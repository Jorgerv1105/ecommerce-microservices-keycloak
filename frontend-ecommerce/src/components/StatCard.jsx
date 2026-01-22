import { Card, CardContent, Stack, Typography } from "@mui/material";

export default function StatCard({ label, value, icon }) {
  return (
    <Card variant="outlined" sx={{ borderColor: "divider" }}>
      <CardContent sx={{ py: 2 }}>
        <Stack direction="row" alignItems="center" justifyContent="space-between" gap={2}>
          <div>
            <Typography variant="body2" color="text.secondary">
              {label}
            </Typography>
            <Typography variant="h6" sx={{ mt: 0.25 }}>
              {value}
            </Typography>
          </div>
          {icon ? <div>{icon}</div> : null}
        </Stack>
      </CardContent>
    </Card>
  );
}
