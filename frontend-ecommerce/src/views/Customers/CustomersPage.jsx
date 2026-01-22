import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Grid,
  IconButton,
  InputAdornment,
  MenuItem,
  Skeleton,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import RefreshIcon from "@mui/icons-material/Refresh";
import SearchIcon from "@mui/icons-material/Search";
import PeopleIcon from "@mui/icons-material/People";

import PageHeader from "../../components/PageHeader.jsx";
import StatCard from "../../components/StatCard.jsx";
import EmptyState from "../../components/EmptyState.jsx";
import { useCustomers } from "../../hooks/useCustomers.js";
import { createCustomer } from "../../services/customerService.js";

const TAX_ID_TYPES = ["CEDULA", "RUC", "PASSPORT"];
const CUSTOMER_TYPES = ["NATURAL_PERSON", "BUSINESS"];

function CreateCustomerDialog({ open, onClose, onCreated }) {
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState(null);

  const [form, setForm] = useState(() => ({
    customerCode: `CUST-${String(Date.now()).slice(-5)}`,
    name: "",
    email: "",
    phone: "",
    address: "",
    taxId: "",
    taxIdType: "CEDULA",
    customerType: "NATURAL_PERSON",
  }));

  const onChange = (key) => (e) => setForm((s) => ({ ...s, [key]: e.target.value }));

  const submit = async () => {
    setErr(null);
    setSaving(true);
    try {
      const payload = {
        customerCode: form.customerCode.trim(),
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        address: form.address.trim(),
        taxId: form.taxId.trim(),
        taxIdType: form.taxIdType,
        customerType: form.customerType,
      };
      const created = await createCustomer(payload);
      onCreated?.(created);
      onClose();
    } catch (e) {
      setErr(
        "No se pudo crear el cliente. Revisa: customerCode único, taxId válido/único y enums (taxIdType/customerType)."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>Nuevo cliente</DialogTitle>
      <DialogContent dividers>
        {err ? (
          <Alert severity="error" sx={{ mb: 2 }}>
            {err}
          </Alert>
        ) : null}

        <Grid container spacing={2}>
          <Grid item xs={12} sm={5}>
            <TextField label="Código" value={form.customerCode} onChange={onChange("customerCode")} fullWidth />
          </Grid>
          <Grid item xs={12} sm={7}>
            <TextField label="Nombre" value={form.name} onChange={onChange("name")} fullWidth />
          </Grid>

          <Grid item xs={12} sm={6}>
            <TextField label="Email" value={form.email} onChange={onChange("email")} fullWidth />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField label="Teléfono" value={form.phone} onChange={onChange("phone")} fullWidth />
          </Grid>
          <Grid item xs={12}>
            <TextField label="Dirección" value={form.address} onChange={onChange("address")} fullWidth />
          </Grid>

          <Grid item xs={12} sm={5}>
            <TextField label="Tax ID" value={form.taxId} onChange={onChange("taxId")} fullWidth />
          </Grid>
          <Grid item xs={12} sm={3}>
            <TextField select label="Tipo" value={form.taxIdType} onChange={onChange("taxIdType")} fullWidth>
              {TAX_ID_TYPES.map((t) => (
                <MenuItem key={t} value={t}>
                  {t}
                </MenuItem>
              ))}
            </TextField>
          </Grid>
          <Grid item xs={12} sm={4}>
            <TextField select label="Cliente" value={form.customerType} onChange={onChange("customerType")} fullWidth>
              {CUSTOMER_TYPES.map((t) => (
                <MenuItem key={t} value={t}>
                  {t}
                </MenuItem>
              ))}
            </TextField>
          </Grid>
        </Grid>

        <Alert severity="info" sx={{ mt: 2 }}>
          Tip: Si te daba 500 antes, casi siempre era porque <b>customerCode</b> no venía o estaba repetido, o porque
          el <b>customerType</b> no coincide con el enum (usa NATURAL_PERSON o BUSINESS).
        </Alert>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} color="inherit">
          Cancelar
        </Button>
        <Button onClick={submit} variant="contained" disabled={saving}>
          Crear
        </Button>
      </DialogActions>
    </Dialog>
  );
}

export default function CustomersPage() {
  const navigate = useNavigate();
  const { data, loading, error, run, setData } = useCustomers();

  const [query, setQuery] = useState("");
  const [openCreate, setOpenCreate] = useState(false);

  const customers = data || [];

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return customers;
    return customers.filter((c) => {
      return (
        String(c.customerCode || "").toLowerCase().includes(q) ||
        String(c.name || "").toLowerCase().includes(q) ||
        String(c.email || "").toLowerCase().includes(q) ||
        String(c.taxId || "").toLowerCase().includes(q)
      );
    });
  }, [customers, query]);

  const onCreated = (created) => setData([created, ...(customers || [])]);

  return (
    <Box>
      <PageHeader
        title="Clientes"
        subtitle="Gestión básica de clientes (listar, crear, ver detalle)."
        crumbs={[{ label: "Panel", to: "/products" }, { label: "Clientes" }]}
        right={
          <Stack direction="row" gap={1} alignItems="center">
            <Tooltip title="Actualizar">
              <IconButton onClick={() => run()} disabled={loading}>
                <RefreshIcon />
              </IconButton>
            </Tooltip>
            <Button variant="contained" startIcon={<AddIcon />} onClick={() => setOpenCreate(true)}>
              Nuevo
            </Button>
          </Stack>
        }
      />

      {error ? (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      ) : null}

      <Grid container spacing={2} sx={{ mb: 2 }}>
        <Grid item xs={12} sm={4}>
          <StatCard label="Total clientes" value={customers.length} icon={<PeopleIcon />} />
        </Grid>
      </Grid>

      <Card variant="outlined">
        <CardContent>
          <Stack direction={{ xs: "column", sm: "row" }} gap={1.5} sx={{ mb: 2 }}>
            <TextField
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar por código, nombre, email o taxId…"
              fullWidth
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon fontSize="small" />
                  </InputAdornment>
                ),
              }}
            />
          </Stack>

          {loading ? (
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Código</TableCell>
                  <TableCell>Nombre</TableCell>
                  <TableCell>Email</TableCell>
                  <TableCell>Tax ID</TableCell>
                  <TableCell>Tipo</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {Array.from({ length: 6 }).map((_, i) => (
                  <TableRow key={i}>
                    {Array.from({ length: 5 }).map((__, j) => (
                      <TableCell key={j}>
                        <Skeleton />
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : filtered.length === 0 ? (
            <EmptyState
              title="No hay clientes"
              subtitle="Crea un cliente nuevo o revisa tu búsqueda."
              actionLabel="Actualizar"
              onAction={() => run()}
            />
          ) : (
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Código</TableCell>
                  <TableCell>Nombre</TableCell>
                  <TableCell>Email</TableCell>
                  <TableCell>Tax ID</TableCell>
                  <TableCell>Tipo</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filtered.map((c) => (
                  <TableRow key={c.id} hover onClick={() => navigate(`/customers/${c.id}`)} sx={{ cursor: "pointer" }}>
                    <TableCell sx={{ fontFamily: "monospace" }}>{c.customerCode}</TableCell>
                    <TableCell>
                      <Typography sx={{ fontWeight: 800 }}>{c.name}</Typography>
                      <Typography variant="caption" color="text.secondary">
                        {c.phone || "—"}
                      </Typography>
                    </TableCell>
                    <TableCell>{c.email}</TableCell>
                    <TableCell>{c.taxId}</TableCell>
                    <TableCell>
                      <Stack direction="row" spacing={1} alignItems="center">
                        <Chip size="small" label={c.taxIdType} variant="outlined" />
                        <Chip size="small" label={c.customerType} />
                      </Stack>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <CreateCustomerDialog open={openCreate} onClose={() => setOpenCreate(false)} onCreated={onCreated} />
    </Box>
  );
}
