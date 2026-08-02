import CircularProgress from '@mui/material/CircularProgress';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

export function Loading({ label = 'Carregando...' }: { label?: string }) {
  return (
    <Stack sx={{ minHeight: 280, alignItems: 'center', justifyContent: 'center' }} spacing={2} aria-live="polite">
      <CircularProgress aria-label={label} />
      <Typography color="text.secondary">{label}</Typography>
    </Stack>
  );
}
