import { Avatar } from '@mui/material';

import { avatarColor, getInitials } from '../lib/labels';

interface UserAvatarProps {
  username: string;
  size?: number;
}

export function UserAvatar({ username, size = 32 }: UserAvatarProps) {
  return (
    <Avatar
      sx={{
        width: size,
        height: size,
        fontSize: Math.max(10, Math.round(size * 0.34)),
        bgcolor: avatarColor(username || 'unknown'),
        color: '#FFFFFF',
        flexShrink: 0,
      }}
    >
      {getInitials(username)}
    </Avatar>
  );
}
