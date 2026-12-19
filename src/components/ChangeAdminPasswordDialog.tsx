import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { KeyRound } from 'lucide-react';
import { useState, type FormEvent } from 'react';

import { InlineNotice } from './InlineNotice';
import { useChangeAdminPassword } from '../hooks/adminQueries';

interface ChangeAdminPasswordDialogProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export function ChangeAdminPasswordDialog({
  open,
  onClose,
  onSuccess,
}: ChangeAdminPasswordDialogProps) {
  const mutation = useChangeAdminPassword();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  function resetAndClose() {
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setError(null);
    onClose();
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (!currentPassword) {
      setError('Enter your current password.');
      return;
    }

    if (newPassword.length < 12) {
      setError('The new password must be at least 12 characters.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('The new passwords do not match.');
      return;
    }

    if (newPassword === currentPassword) {
      setError('The new password must be different from the current password.');
      return;
    }

    try {
      await mutation.mutateAsync({ currentPassword, newPassword });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      onSuccess();
      onClose();
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : 'Could not change the password.',
      );
    }
  }

  return (
    <Dialog
      open={open}
      onClose={mutation.isPending ? undefined : resetAndClose}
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
              <KeyRound size={15} />
            </Box>
            <Box>
              <Typography sx={{ fontSize: '0.9375rem', fontWeight: 600 }}>
                Change password
              </Typography>
              <Typography sx={{ fontSize: '0.6875rem', color: 'text.secondary' }}>
                Update your admin password
              </Typography>
            </Box>
          </Stack>
        </DialogTitle>

        <DialogContent sx={{ pt: 1.5 }}>
          <Stack spacing={1.25}>
            <TextField
              label="Current password"
              type="password"
              size="small"
              value={currentPassword}
              onChange={(event) => setCurrentPassword(event.target.value)}
              autoFocus
              autoComplete="current-password"
              fullWidth
            />
            <TextField
              label="New password"
              type="password"
              size="small"
              value={newPassword}
              onChange={(event) => setNewPassword(event.target.value)}
              autoComplete="new-password"
              helperText="At least 12 characters."
              fullWidth
            />
            <TextField
              label="Confirm new password"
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
            onClick={resetAndClose}
            disabled={mutation.isPending}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            variant="contained"
            size="small"
            disabled={mutation.isPending}
          >
            {mutation.isPending ? 'Saving…' : 'Change password'}
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  );
}
