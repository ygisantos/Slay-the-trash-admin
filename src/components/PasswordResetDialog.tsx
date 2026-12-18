import {
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  InputAdornment,
  Stack,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';
import {
  Check,
  Copy,
  Eye,
  EyeOff,
  KeyRound,
} from 'lucide-react';
import { useState } from 'react';

import { InlineNotice } from './InlineNotice';
import { useResetUserPassword } from '../hooks/queries';
import { generateRandomPassword } from '../lib/password';
import type { AdminUser } from '../types/models';

interface PasswordResetDialogProps {
  user: AdminUser | null;
  open: boolean;
  onClose: () => void;
}

export function PasswordResetDialog({
  user,
  open,
  onClose,
}: PasswordResetDialogProps) {
  const resetMutation = useResetUserPassword();
  const [newPassword, setNewPassword] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(true);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function handleClose() {
    if (resetMutation.isPending) {
      return;
    }

    onClose();
  }

  function handleReset() {
    if (!user) {
      return;
    }

    const generated = generateRandomPassword();
    setError(null);
    setCopied(false);
    setNewPassword(generated);

    resetMutation.mutate(
      {
        userDocumentId: user.id,
        username: user.username,
        newPassword: generated,
      },
      {
        onError: (mutationError) => {
          setNewPassword(null);
          setError(
            mutationError instanceof Error
              ? mutationError.message
              : 'Could not reset the password. Please try again.',
          );
        },
      },
    );
  }

  async function handleCopy() {
    if (!newPassword) {
      return;
    }

    try {
      await navigator.clipboard.writeText(newPassword);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setError('Could not copy automatically. Select the password and copy it.');
    }
  }

  const succeeded = resetMutation.isSuccess && Boolean(newPassword);

  return (
    <Dialog
      open={open}
      onClose={handleClose}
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
              {succeeded ? 'New password' : 'Reset password'}
            </Typography>
            <Typography sx={{ fontSize: '0.6875rem', color: 'text.secondary' }}>
              {user?.username ?? 'Player account'}
            </Typography>
          </Box>
        </Stack>
      </DialogTitle>

      <DialogContent sx={{ pt: 1.5 }}>
        {succeeded ? (
          <Stack spacing={1.25}>
            <Typography sx={{ fontSize: '0.78125rem', color: 'text.secondary' }}>
              The password was updated. Share it with the player securely; it
              will not be shown again after you close this dialog.
            </Typography>
            <TextField
              label="New password"
              value={newPassword ?? ''}
              type={showPassword ? 'text' : 'password'}
              size="small"
              fullWidth
              autoFocus
              slotProps={{
                input: {
                  readOnly: true,
                  endAdornment: (
                    <InputAdornment position="end">
                      <Tooltip
                        title={
                          showPassword ? 'Hide password' : 'Show password'
                        }
                      >
                        <IconButton
                          aria-label={
                            showPassword ? 'Hide password' : 'Show password'
                          }
                          onClick={() => setShowPassword((visible) => !visible)}
                          edge="end"
                          size="small"
                        >
                          {showPassword ? (
                            <EyeOff size={15} />
                          ) : (
                            <Eye size={15} />
                          )}
                        </IconButton>
                      </Tooltip>
                    </InputAdornment>
                  ),
                },
                inputLabel: { shrink: true },
              }}
              sx={{
                '& input': {
                  fontFamily:
                    'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace',
                  fontSize: '0.8125rem',
                  letterSpacing: '0.02em',
                },
              }}
            />
            {error ? <InlineNotice tone="error">{error}</InlineNotice> : null}
          </Stack>
        ) : (
          <Stack spacing={1.25}>
            <Typography sx={{ fontSize: '0.78125rem', color: 'text.secondary' }}>
              Generate a new random password for this account. The change is
              saved immediately.
            </Typography>
            <InlineNotice tone="warning" sx={{ mb: 0 }}>
              The player will need the new password the next time they log in.
            </InlineNotice>
            {error ? <InlineNotice tone="error">{error}</InlineNotice> : null}
          </Stack>
        )}
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 2.25, gap: 0.75 }}>
        {succeeded ? (
          <>
            <Button
              variant="outlined"
              size="small"
              startIcon={copied ? <Check size={14} /> : <Copy size={14} />}
              onClick={() => void handleCopy()}
            >
              {copied ? 'Copied' : 'Copy password'}
            </Button>
            <Button variant="contained" size="small" onClick={handleClose}>
              Done
            </Button>
          </>
        ) : (
          <>
            <Button size="small" onClick={handleClose} disabled={resetMutation.isPending}>
              Cancel
            </Button>
            <Button
              variant="contained"
              size="small"
              color="warning"
              startIcon={
                resetMutation.isPending ? (
                  <CircularProgress size={13} color="inherit" />
                ) : (
                  <KeyRound size={14} />
                )
              }
              onClick={handleReset}
              disabled={resetMutation.isPending}
            >
              {resetMutation.isPending ? 'Resetting…' : 'Reset password'}
            </Button>
          </>
        )}
      </DialogActions>
    </Dialog>
  );
}
