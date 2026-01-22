import React from "react";
import { Alert, AlertTitle, Box, Button } from "@mui/material";

export default function ErrorState({ title = "Ocurrió un error", message, onRetry }) {
  return (
    <Box sx={{ width: "100%" }}>
      <Alert severity="error">
        <AlertTitle>{title}</AlertTitle>
        {message || "No se pudo completar la operación."}
        {onRetry ? (
          <Box sx={{ mt: 2 }}>
            <Button variant="contained" onClick={onRetry}>Reintentar</Button>
          </Box>
        ) : null}
      </Alert>
    </Box>
  );
}
