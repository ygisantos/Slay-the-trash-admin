import {
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Snackbar,
  Stack,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';
import {
  Ban,
  CircleCheck,
  ShieldCheck,
  Trash2,
  UserPlus,
} from 'lucide-react';
import { useState, type FormEvent } from 'react';

import { DataTable } from '../components/DataTable';
import { ExportButton } from '../components/ExportButton';
import { InlineNotice } from '../components/InlineNotice';
import { PageHeader } from '../components/PageHeader';
import { ErrorState, LoadingState } from '../components/QueryStates';
import { SectionCard } from '../components/SectionCard';
import { StatCard } from '../components/StatCard';
import { UserAvatar } from '../components/UserAvatar';
import {
  useAdminMe,
  useAdminUsers,
  useCreateAdminAccount,
  useDeleteAdminAccount,
  useSetAdminDisabled,
} from '../hooks/adminQueries';
import { exportFileName, exportWorkbook } from '../lib/excel';
import { formatDate, formatDateTime, formatNumber } from '../lib/dates';
import type { AdminAccount } from '../services/adminApi';

type PendingAction = {
  kind: 'disable' | 'enable' | 'delete';
  username: string;
};

function dateValue(value: string | null): Date | null {
  if (!value) {
    return null;
  }

  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function AddAdminDialog({
  open,
  onClose,
  onCreated,
}: {
  open: boolean;
  onClose: () => void;
  onCreated: () => void;
}) {
  const createMutation = useCreateAdminAccount();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  function clearAndClose() {
    setUsername('');
    setPassword('');
    setConfirmPassword('');
    setError(null);
    onClose();
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (!username.trim()) {
      setError('Enter a username for the new admin.');
      return;
    }

    if (password.length < 12) {
      setError('The password must be at least 12 characters.');
      return;
    }

    if (password !== confirmPassword) {
      setError('The passwords do not match.');
      return;
    }

    try {
      await createMutation.mutateAsync({ username, password });
      setUsername('');
      setPassword('');
      setConfirmPassword('');
      onCreated();
      onClose();
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : 'Could not create the admin account.',
      );
    }
  }

  return (
    <Dialog
      open={open}
      onClose={createMutation.isPending ? undefined : clearAndClose}
      maxWidth="xs"
      fullWidth
      sx={{
        '& .MuiDialog-paper': {
          border: '1px solid',
          borderColor: 'divider',
          borderRadius: 2,
        },
      }}
    >
      <Box component="form" onSubmit={(event) => void handleSubmit(event)}>
        <DialogTitle sx={{ pb: 0.5 }}>
          <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
            <Box
              sx={{
                display: 'grid',
                placeItems: 'center',
                width: 28,
                height: 28,
                borderRadius: 1,
                bgcolor: 'background.default',
                color: 'primary.main',
              }}
            >
              <UserPlus size={15} />
            </Box>
            <Box>
              <Typography sx={{ fontSize: '0.9375rem', fontWeight: 600 }}>
                Add admin
              </Typography>
              <Typography sx={{ fontSize: '0.6875rem', color: 'text.secondary' }}>
                Create another admin sign-in
              </Typography>
            </Box>
          </Stack>
        </DialogTitle>

        <DialogContent sx={{ pt: 1.5 }}>
          <Stack spacing={1.25}>
            <TextField
              label="Username"
              size="small"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              autoFocus
              autoComplete="off"
              helperText="Letters, numbers, dots, underscores, @, or hyphens."
              fullWidth
            />
            <TextField
              label="Password"
              type="password"
              size="small"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete="new-password"
              helperText="At least 12 characters."
              fullWidth
            />
            <TextField
              label="Confirm password"
              type="password"
              size="small"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              autoComplete="new-password"
              fullWidth
            />
            {error ? (
              <InlineNotice tone="error" sx={{ mb: 0 }}>
                {error}
              </InlineNotice>
            ) : null}
          </Stack>
        </DialogContent>

        <DialogActions sx={{ px: 3, pb: 2.25, gap: 0.75 }}>
          <Button
            size="small"
            onClick={clearAndClose}
            disabled={createMutation.isPending}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            variant="contained"
            size="small"
            disabled={createMutation.isPending}
          >
            {createMutation.isPending ? 'Adding…' : 'Add admin'}
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  );
}

export function AdminUsersPage() {
  const usersQuery = useAdminUsers();
  const meQuery = useAdminMe();
  const disableMutation = useSetAdminDisabled();
  const deleteMutation = useDeleteAdminAccount();
  const [addOpen, setAddOpen] = useState(false);
  const [pendingAction, setPendingAction] = useState<PendingAction | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const admins = usersQuery.data ?? [];
  const active = admins.filter((admin) => !admin.disabled).length;
  const disabled = admins.length - active;
  const actionPending = disableMutation.isPending || deleteMutation.isPending;

  function requestAction(action: PendingAction) {
    setActionError(null);
    setPendingAction(action);
  }

  async function confirmAction() {
    if (!pendingAction) {
      return;
    }

    setActionError(null);

    try {
      if (pendingAction.kind === 'delete') {
        await deleteMutation.mutateAsync(pendingAction.username);
        setNotice(`Admin ${pendingAction.username} removed.`);
      } else {
        const nextDisabled = pendingAction.kind === 'disable';
        await disableMutation.mutateAsync({
          username: pendingAction.username,
          disabled: nextDisabled,
        });
        setNotice(
          `Admin ${pendingAction.username} ${nextDisabled ? 'disabled' : 'enabled'}.`,
        );
      }

      setPendingAction(null);
    } catch (caught) {
      setActionError(
        caught instanceof Error
          ? caught.message
          : 'Could not update the admin account.',
      );
    }
  }

  const actionIsDelete = pendingAction?.kind === 'delete';

  async function handleExport() {
    await exportWorkbook(exportFileName('admin-users'), [
      {
        name: 'Admin accounts',
        headers: ['Username', 'Status', 'Last sign-in', 'Created', 'Updated'],
        rows: admins.map((admin) => [
          admin.username,
          admin.disabled ? 'Disabled' : 'Active',
          admin.lastLoginAt
            ? formatDateTime(dateValue(admin.lastLoginAt))
            : 'Never',
          formatDate(dateValue(admin.createdAt)),
          formatDateTime(dateValue(admin.updatedAt)),
        ]),
        widths: [28, 12, 22, 16, 22],
      },
    ]);
  }

  return (
    <>
      <PageHeader
        title="Admin users"
        description="Manage who can sign in to this console. Admin accounts are separate from game players."
        actions={
          <Stack direction="row" spacing={0.75} sx={{ alignItems: 'center' }}>
            <ExportButton
              onExport={handleExport}
              disabled={usersQuery.isPending || admins.length === 0}
            />
            <Button
              variant="contained"
              size="small"
              startIcon={<UserPlus size={14} />}
              onClick={() => setAddOpen(true)}
            >
              Add admin
            </Button>
          </Stack>
        }
      />

      <InlineNotice sx={{ mb: 1.5 }}>
        Admin sign-ins, sign-outs, password changes, and account changes are
        recorded in the activity log.
      </InlineNotice>

      {usersQuery.error ? (
        <ErrorState
          error={usersQuery.error}
          onRetry={() => void usersQuery.refetch()}
        />
      ) : null}

      {usersQuery.isPending ? (
        <LoadingState label="Loading admin accounts…" />
      ) : null}

      {usersQuery.data ? (
        <Stack spacing={1.5}>
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: {
                xs: '1fr',
                sm: 'repeat(3, minmax(0, 1fr))',
              },
              gap: 1.5,
            }}
          >
            <StatCard
              label="Admin accounts"
              value={formatNumber(admins.length)}
              helper="Can sign in to this console"
              icon={<ShieldCheck size={17} />}
              accent="#4A7893"
            />
            <StatCard
              label="Active"
              value={formatNumber(active)}
              helper="Currently allowed to sign in"
              icon={<CircleCheck size={17} />}
              accent="#7E9F2C"
            />
            <StatCard
              label="Disabled"
              value={formatNumber(disabled)}
              helper="Sign-in blocked"
              icon={<Ban size={17} />}
              accent="#C15A46"
            />
          </Box>

          <SectionCard
            title="Admin accounts"
            description={`${formatNumber(admins.length)} admin account${admins.length === 1 ? '' : 's'} in total.`}
          >
            <DataTable<AdminAccount>
              rows={admins}
              getRowKey={(row) => row.username}
              columns={[
                {
                  key: 'username',
                  label: 'Admin',
                  render: (row) => (
                    <Stack
                      direction="row"
                      spacing={1}
                      sx={{ alignItems: 'center' }}
                    >
                      <UserAvatar username={row.username} size={26} />
                      <Typography sx={{ fontSize: '0.8125rem', fontWeight: 600 }}>
                        {row.username}
                      </Typography>
                      {row.username === meQuery.data?.username ? (
                        <Chip size="small" label="You" variant="outlined" />
                      ) : null}
                    </Stack>
                  ),
                },
                {
                  key: 'status',
                  label: 'Status',
                  render: (row) => (
                    <Chip
                      size="small"
                      label={row.disabled ? 'Disabled' : 'Active'}
                      color={row.disabled ? 'error' : 'success'}
                      variant="outlined"
                    />
                  ),
                },
                {
                  key: 'lastLogin',
                  label: 'Last sign-in',
                  render: (row) => formatDateTime(dateValue(row.lastLoginAt)),
                  cellSx: { whiteSpace: 'nowrap' },
                },
                {
                  key: 'created',
                  label: 'Created',
                  render: (row) => formatDate(dateValue(row.createdAt)),
                  cellSx: { whiteSpace: 'nowrap' },
                },
                {
                  key: 'actions',
                  label: '',
                  align: 'right',
                  render: (row) => {
                    if (row.username === meQuery.data?.username) {
                      return null;
                    }

                    return (
                      <Stack
                        direction="row"
                        spacing={0.25}
                        sx={{ justifyContent: 'flex-end' }}
                      >
                        <Tooltip
                          title={row.disabled ? 'Enable admin' : 'Disable admin'}
                        >
                          <IconButton
                            size="small"
                            aria-label={
                              row.disabled ? 'Enable admin' : 'Disable admin'
                            }
                            onClick={() =>
                              requestAction({
                                kind: row.disabled ? 'enable' : 'disable',
                                username: row.username,
                              })
                            }
                          >
                            {row.disabled ? (
                              <CircleCheck size={15} />
                            ) : (
                              <Ban size={15} />
                            )}
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Remove admin">
                          <IconButton
                            size="small"
                            aria-label="Remove admin"
                            onClick={() =>
                              requestAction({
                                kind: 'delete',
                                username: row.username,
                              })
                            }
                          >
                            <Trash2 size={15} />
                          </IconButton>
                        </Tooltip>
                      </Stack>
                    );
                  },
                },
              ]}
              emptyText="No admin accounts found."
            />
          </SectionCard>
        </Stack>
      ) : null}

      <AddAdminDialog
        open={addOpen}
        onClose={() => setAddOpen(false)}
        onCreated={() => setNotice('Admin account created.')}
      />

      <Dialog
        open={Boolean(pendingAction)}
        onClose={actionPending ? undefined : () => setPendingAction(null)}
        maxWidth="xs"
        fullWidth
        sx={{
          '& .MuiDialog-paper': {
            border: '1px solid',
            borderColor: 'divider',
            borderRadius: 2,
          },
        }}
      >
        <DialogTitle sx={{ fontSize: '0.9375rem', pb: 0.5 }}>
          {actionIsDelete
            ? 'Remove admin'
            : pendingAction?.kind === 'disable'
              ? 'Disable admin'
              : 'Enable admin'}
        </DialogTitle>
        <DialogContent sx={{ pt: 1 }}>
          <Typography sx={{ fontSize: '0.8125rem', color: 'text.secondary', lineHeight: 1.55 }}>
            {actionIsDelete
              ? `Remove the admin account "${pendingAction?.username}"? This cannot be undone.`
              : pendingAction?.kind === 'disable'
                ? `Disable "${pendingAction?.username}"? They will not be able to sign in, and existing admin sessions may remain active for a short time.`
                : `Enable "${pendingAction?.username}"? They will be able to sign in again.`}
          </Typography>
          {actionError ? (
            <InlineNotice tone="error" sx={{ mt: 1.25, mb: 0 }}>
              {actionError}
            </InlineNotice>
          ) : null}
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.25, gap: 0.75 }}>
          <Button
            size="small"
            onClick={() => setPendingAction(null)}
            disabled={actionPending}
          >
            Cancel
          </Button>
          <Button
            variant="contained"
            size="small"
            color={pendingAction?.kind === 'enable' ? 'primary' : 'error'}
            onClick={() => void confirmAction()}
            disabled={actionPending}
          >
            {actionPending
              ? 'Saving…'
              : actionIsDelete
                ? 'Remove admin'
                : pendingAction?.kind === 'disable'
                  ? 'Disable admin'
                  : 'Enable admin'}
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={Boolean(notice)}
        autoHideDuration={3500}
        onClose={() => setNotice(null)}
        message={notice ?? ''}
      />
    </>
  );
}
