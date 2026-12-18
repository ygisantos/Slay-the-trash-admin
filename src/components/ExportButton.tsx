import { Button, CircularProgress, Snackbar } from '@mui/material';
import { FileSpreadsheet } from 'lucide-react';
import { useState } from 'react';

interface ExportButtonProps {
  onExport: () => Promise<void>;
  disabled?: boolean;
  label?: string;
}

export function ExportButton({
  onExport,
  disabled = false,
  label = 'Export Excel',
}: ExportButtonProps) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleExport() {
    setBusy(true);

    try {
      await onExport();
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : 'Could not create the Excel file.',
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <Button
        variant="outlined"
        size="small"
        disabled={disabled || busy}
        startIcon={
          busy ? (
            <CircularProgress size={13} color="inherit" />
          ) : (
            <FileSpreadsheet size={14} />
          )
        }
        onClick={() => void handleExport()}
        sx={{ flexShrink: 0 }}
      >
        {busy ? 'Exporting…' : label}
      </Button>
      <Snackbar
        open={Boolean(error)}
        autoHideDuration={4500}
        onClose={() => setError(null)}
        message={error ?? 'Could not create the Excel file.'}
      />
    </>
  );
}
