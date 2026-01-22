import React from "react";
import { Box, CircularProgress, Typography } from "@mui/material";

export default function Loader({ full = false, label = "Cargando..." }) {
  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 2,
        minHeight: full ? "100vh" : 240,
        width: "100%"
      }}
    >
      <CircularProgress />
      <Typography variant="body1">{label}</Typography>
    </Box>
  );
}
