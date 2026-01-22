import React from "react";
import { Link } from "react-router-dom";
import { Box, Button, Typography } from "@mui/material";

export default function NotFoundPage() {
  return (
    <Box sx={{ p: 4 }}>
      <Typography variant="h4" sx={{ mb: 1 }}>404</Typography>
      <Typography sx={{ mb: 2 }}>Página no encontrada.</Typography>
      <Button component={Link} to="/products" variant="contained">Ir a Productos</Button>
    </Box>
  );
}
