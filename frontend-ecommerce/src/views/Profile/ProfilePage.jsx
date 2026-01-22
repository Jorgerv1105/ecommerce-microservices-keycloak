import React, { useMemo, useState } from "react";
import {
  Alert,
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Divider,
  Grid,
  Stack,
  Typography,
  Accordion,
  AccordionSummary,
  AccordionDetails,
} from "@mui/material";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import PageHeader from "../../components/PageHeader.jsx";
import { useAuth } from "../../hooks/useAuth.jsx";
import { decodeJwt, formatDateTime, getInitials } from "../../utils/format.js";

export default function ProfilePage() {
  const { user, token } = useAuth();
  const [copied, setCopied] = useState(false);

  const claims = useMemo(() => decodeJwt(token), [token]);

  const roleEntries = useMemo(() => {
    const roles = user?.rolesPorEmpresa || user?.roles || {};
    // rolesPorEmpresa viene como { FRONTEND_ECOMMERCE: ["User"] }
    const entries = [];
    if (Array.isArray(roles)) return roles.map((r) => ["roles", r]);
    if (roles && typeof roles === "object") {
      Object.keys(roles).forEach((k) => {
        const v = roles[k];
        if (Array.isArray(v)) v.forEach((r) => entries.push([k, r]));
        else entries.push([k, String(v)]);
      });
    }
    return entries;
  }, [user]);

  const expiresAt = claims?.exp ? new Date(claims.exp * 1000).toISOString() : null;
  const issuedAt = claims?.iat ? new Date(claims.iat * 1000).toISOString() : null;

  const copyToken = async () => {
    try {
      await navigator.clipboard.writeText(token || "");
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  };

  return (
    <Box>
      <PageHeader
        title="Perfil"
        subtitle="Información del usuario autenticado (Keycloak/JWT)"
        crumbs={[{ label: "Panel", to: "/products" }, { label: "Perfil" }]}
      />

      {!token ? (
        <Alert severity="warning">No hay sesión activa. Vuelve a iniciar sesión.</Alert>
      ) : null}

      <Grid container spacing={2}>
        <Grid item xs={12} md={5}>
          <Card variant="outlined">
            <CardContent>
              <Stack direction="row" spacing={1.5} alignItems="center">
                <Avatar sx={{ width: 56, height: 56 }}>
                  {getInitials(user?.username || user?.email || "U")}
                </Avatar>
                <Box sx={{ minWidth: 0 }}>
                  <Typography variant="h6" sx={{ fontWeight: 900 }} noWrap>
                    {user?.username || "Usuario"}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" noWrap>
                    {user?.email || "—"}
                  </Typography>
                </Box>
              </Stack>

              <Divider sx={{ my: 2 }} />

              <Stack spacing={1}>
                <Typography variant="subtitle2" sx={{ fontWeight: 800 }}>
                  Roles
                </Typography>

                {roleEntries?.length ? (
                  <Stack direction="row" flexWrap="wrap" gap={1}>
                    {roleEntries.map(([scope, role], idx) => (
                      <Chip key={idx} size="small" label={`${scope}: ${role}`} />
                    ))}
                  </Stack>
                ) : (
                  <Typography variant="body2" color="text.secondary">
                    No se encontraron roles en la sesión.
                  </Typography>
                )}
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={7}>
          <Card variant="outlined">
            <CardContent>
              <Typography variant="subtitle1" sx={{ fontWeight: 900, mb: 1 }}>
                Token JWT
              </Typography>

              <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1 }}>
                <Button
                  variant="contained"
                  size="small"
                  startIcon={<ContentCopyIcon />}
                  onClick={copyToken}
                  disabled={!token}
                >
                  Copiar token
                </Button>
                {copied ? <Chip color="success" size="small" label="Copiado" /> : null}
              </Stack>

              <Grid container spacing={1.5} sx={{ mt: 0.5 }}>
                <Grid item xs={12} sm={6}>
                  <Typography variant="caption" color="text.secondary">
                    Emitido (iat)
                  </Typography>
                  <Typography variant="body2">{issuedAt ? formatDateTime(issuedAt) : "—"}</Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="caption" color="text.secondary">
                    Expira (exp)
                  </Typography>
                  <Typography variant="body2">{expiresAt ? formatDateTime(expiresAt) : "—"}</Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="caption" color="text.secondary">
                    Issuer (iss)
                  </Typography>
                  <Typography variant="body2" sx={{ wordBreak: "break-word" }}>
                    {claims?.iss || "—"}
                  </Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="caption" color="text.secondary">
                    Subject (sub)
                  </Typography>
                  <Typography variant="body2" sx={{ wordBreak: "break-word" }}>
                    {claims?.sub || "—"}
                  </Typography>
                </Grid>
              </Grid>

              <Accordion sx={{ mt: 2 }} disableGutters>
                <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                  <Typography variant="subtitle2" sx={{ fontWeight: 800 }}>
                    Ver claims completos
                  </Typography>
                </AccordionSummary>
                <AccordionDetails>
                  <Box
                    component="pre"
                    sx={{
                      m: 0,
                      p: 2,
                      bgcolor: "grey.100",
                      borderRadius: 2,
                      overflow: "auto",
                      maxHeight: 320,
                      fontSize: 12,
                    }}
                  >
                    {JSON.stringify(claims || {}, null, 2)}
                  </Box>
                </AccordionDetails>
              </Accordion>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}
