import { Box, Button, Card, CardContent, Stack, Typography } from '@mui/material';
import { LayoutDashboard } from 'lucide-react';
import { Link as RouterLink } from 'react-router-dom';

export function NotFoundPage() {
  return (
    <Card sx={{ maxWidth: 440, mx: 'auto', mt: { xs: 4, md: 8 } }}>
      <CardContent sx={{ p: { xs: 3, md: 4 }, textAlign: 'center' }}>
        <Stack spacing={1.5} sx={{ alignItems: 'center' }}>
          <Box
            sx={{
              display: 'grid',
              placeItems: 'center',
              width: 40,
              height: 40,
              borderRadius: 1,
              border: '1px solid',
              borderColor: 'divider',
              bgcolor: 'background.default',
              color: 'text.secondary',
              fontSize: '0.75rem',
              fontWeight: 600,
            }}
          >
            404
          </Box>
          <Typography sx={{ fontSize: '1.1rem', fontWeight: 600 }}>
            Page not found
          </Typography>
          <Typography sx={{ fontSize: '0.8125rem', color: 'text.secondary' }}>
            The admin data section you requested does not exist.
          </Typography>
          <Button
            variant="contained"
            component={RouterLink}
            to="/game/dashboard"
            startIcon={<LayoutDashboard size={14} />}
          >
            Back to dashboard
          </Button>
        </Stack>
      </CardContent>
    </Card>
  );
}
