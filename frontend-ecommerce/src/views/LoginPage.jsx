import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Alert,
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Divider,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import LockIcon from "@mui/icons-material/Lock";
import { useAuth } from "../hooks/useAuth.jsx";

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [username, setUsername] = useState("demo");
  const [password, setPassword] = useState("demo123");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login(username.trim(), password);
      navigate("/products", { replace: true });
    } catch (err) {
      setError("No se pudo iniciar sesión. Revisa usuario/clave o que Keycloak esté activo.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "grid",
        placeItems: "center",
        p: 2,
        background:
          "radial-gradient(1200px 700px at 20% 10%, rgba(25,118,210,0.18), transparent 60%), radial-gradient(900px 500px at 90% 30%, rgba(123,31,162,0.16), transparent 55%), #f6f8fb",
      }}
    >
      <Card sx={{ width: "100%", maxWidth: 460 }} variant="outlined">
        <CardContent sx={{ p: 3 }}>
          <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mb: 2 }}>
            <Avatar sx={{ bgcolor: "primary.main" }}>
              <LockIcon />
            </Avatar>
            <Box>
              <Typography variant="h5" sx={{ fontWeight: 900, lineHeight: 1.2 }}>
                Iniciar sesión
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Token JWT vía KeycloakAdapter
              </Typography>
            </Box>
          </Stack>

          <Divider sx={{ mb: 2 }} />

          {error ? (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          ) : null}

          <Box component="form" onSubmit={onSubmit} sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
            <TextField
              label="Usuario"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoComplete="username"
              required
            />
            <TextField
              label="Contraseña"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              required
            />

            <Button type="submit" variant="contained" disabled={loading} size="large">
              {loading ? "Ingresando..." : "Ingresar"}
            </Button>

            <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5 }}>
              Si te da 401, revisa que hayas pegado el token en el Gateway/Adapter y que el realm + client estén correctos.
            </Typography>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
}
