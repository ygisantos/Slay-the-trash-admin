import {
  Box,
  Button,
  Divider,
  Menu,
  MenuItem,
  Snackbar,
  Stack,
  Typography,
} from '@mui/material';
import { ChevronDown, KeyRound, LogOut } from 'lucide-react';
import { useState } from 'react';

import { ChangeAdminPasswordDialog } from './ChangeAdminPasswordDialog';
import { UserAvatar } from './UserAvatar';
import { useAdminMe } from '../hooks/adminQueries';
import { signOutAdmin } from '../services/adminApi';

export function AdminAccountMenu() {
  const { data: admin } = useAdminMe();
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
  const [passwordOpen, setPasswordOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const username = admin?.username ?? 'Admin';

  async function handleSignOut() {
    setAnchorEl(null);
    setSigningOut(true);

    try {
      await signOutAdmin();
      window.location.assign('/admin/login');
    } catch (caught) {
      setSigningOut(false);
      setNotice(
        caught instanceof Error ? caught.message : 'Could not sign out.',
      );
    }
  }

  return (
    <>
      <Button
        size="small"
        color="inherit"
        aria-label="Admin account menu"
        aria-haspopup="menu"
        aria-expanded={Boolean(anchorEl)}
        onClick={(event) => setAnchorEl(event.currentTarget)}
        sx={{
          minHeight: 30,
          minWidth: 0,
          px: 0.5,
          pr: 0.75,
          gap: 0.75,
          border: '1px solid',
          borderColor: 'divider',
          bgcolor: 'background.paper',
          '&:hover': { bgcolor: 'background.default' },
        }}
      >
        <UserAvatar username={username} size={22} />
        <Typography
          sx={{
            display: { xs: 'none', sm: 'block' },
            maxWidth: 130,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
            fontSize: '0.75rem',
            fontWeight: 600,
          }}
        >
          {username}
        </Typography>
        <ChevronDown size={13} />
      </Button>

      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={() => setAnchorEl(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        slotProps={{
          paper: {
            sx: { width: 220, mt: 0.75 },
          },
        }}
      >
        <Box sx={{ px: 1.5, py: 1 }}>
          <Typography
            sx={{
              fontSize: '0.625rem',
              fontWeight: 600,
              letterSpacing: '0.05em',
              textTransform: 'uppercase',
              color: 'text.secondary',
            }}
          >
            Signed in as
          </Typography>
          <Typography
            noWrap
            sx={{ mt: 0.25, fontSize: '0.8125rem', fontWeight: 600 }}
          >
            {username}
          </Typography>
        </Box>
        <Divider />
        <MenuItem
          onClick={() => {
            setAnchorEl(null);
            setPasswordOpen(true);
          }}
        >
          <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
            <KeyRound size={14} />
            Change password
          </Stack>
        </MenuItem>
        <MenuItem onClick={() => void handleSignOut()} disabled={signingOut}>
          <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
            <LogOut size={14} />
            {signingOut ? 'Signing out…' : 'Sign out'}
          </Stack>
        </MenuItem>
      </Menu>

      <ChangeAdminPasswordDialog
        open={passwordOpen}
        onClose={() => setPasswordOpen(false)}
        onSuccess={() => setNotice('Password updated.')}
      />

      <Snackbar
        open={Boolean(notice)}
        autoHideDuration={3500}
        onClose={() => setNotice(null)}
        message={notice ?? ''}
      />
    </>
  );
}
