import { Box, Breadcrumbs, Link, Stack, Typography } from "@mui/material";
import { Link as RouterLink } from "react-router-dom";

export default function PageHeader({ title, subtitle, crumbs = [], right }) {
  return (
    <Box sx={{ mb: 2 }}>
      <Stack direction="row" alignItems="flex-end" justifyContent="space-between" gap={2} flexWrap="wrap">
        <Box>
          {crumbs?.length > 0 && (
            <Breadcrumbs aria-label="breadcrumb" sx={{ mb: 0.75 }}>
              {crumbs.map((c, idx) =>
                c?.to ? (
                  <Link key={idx} component={RouterLink} to={c.to} underline="hover" color="inherit">
                    {c.label}
                  </Link>
                ) : (
                  <Typography key={idx} color="text.secondary">
                    {c.label}
                  </Typography>
                )
              )}
            </Breadcrumbs>
          )}

          <Typography variant="h5" sx={{ fontWeight: 800 }}>
            {title}
          </Typography>
          {subtitle ? (
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
              {subtitle}
            </Typography>
          ) : null}
        </Box>

        {right ? <Box sx={{ display: "flex", gap: 1, alignItems: "center" }}>{right}</Box> : null}
      </Stack>
    </Box>
  );
}
