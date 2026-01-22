import { Box, Button, Paper, Stack, Typography } from "@mui/material";

export default function EmptyState({
  title = "No hay datos",
  subtitle = "No se encontró información para mostrar.",
  actionLabel,
  onAction,
}) {
  return (
    <Paper variant="outlined" sx={{ p: 3, borderStyle: "dashed" }}>
      <Stack spacing={1.2} alignItems="flex-start">
        <Typography variant="subtitle1" sx={{ fontWeight: 800 }}>
          {title}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {subtitle}
        </Typography>
        {actionLabel && onAction ? (
          <Box sx={{ pt: 1 }}>
            <Button variant="contained" onClick={onAction}>
              {actionLabel}
            </Button>
          </Box>
        ) : null}
      </Stack>
    </Paper>
  );
}
