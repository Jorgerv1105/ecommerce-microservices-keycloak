import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Grid,
  MenuItem,
  Stack,
  TextField,
} from "@mui/material";
import PageHeader from "../../components/PageHeader.jsx";
import Loader from "../../components/Loader.jsx";
import { getCustomer, updateCustomer } from "../../services/customerService.js";

const TAX_ID_TYPES = ["CEDULA", "RUC", "PASSPORT"];
const CUSTOMER_TYPES = ["NATURAL_PERSON", "BUSINESS"];

export default function CustomerDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    taxId: "",
    taxIdType: "CEDULA",
    customerType: "NATURAL_PERSON",
  });

  const canSave = form.name && form.email;

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        setLoading(true);
        const c = await getCustomer(id);
        if (!mounted) return;
        setForm({
          name: c.name || "",
          email: c.email || "",
          phone: c.phone || "",
          address: c.address || "",
          taxId: c.taxId || "",
          taxIdType: c.taxIdType || "CEDULA",
          customerType: c.customerType || "NATURAL_PERSON",
        });
      } catch (e) {
        if (mounted) setError("No se pudo cargar el cliente.");
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, [id]);

  const onChange = (field) => (e) => setForm((s) => ({ ...s, [field]: e.target.value }));

  const onSave = async () => {
    try {
      setSaving(true);
      setError(null);
      await updateCustomer(id, {
        name: form.name,
        email: form.email,
        phone: form.phone,
        address: form.address,
        taxId: form.taxId,
        taxIdType: form.taxIdType,
        customerType: form.customerType,
      });
      navigate("/customers");
    } catch (e) {
      setError("No se pudo guardar. Revisa que los campos sean válidos.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Loader />;

  return (
    <Box>
      <PageHeader
        title="Detalle de Cliente"
        subtitle={`ID: ${id}`}
        crumbs={[{ label: "Clientes", to: "/customers" }, { label: "Detalle" }]}
        right={
          <Stack direction="row" gap={1}>
            <Button color="inherit" onClick={() => navigate("/customers")}>
              Volver
            </Button>
            <Button variant="contained" disabled={!canSave || saving} onClick={onSave}>
              {saving ? "Guardando..." : "Guardar"}
            </Button>
          </Stack>
        }
      />

      {error ? (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      ) : null}

      <Card variant="outlined">
        <CardContent>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth label="Nombre" value={form.name} onChange={onChange("name")} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth label="Email" value={form.email} onChange={onChange("email")} />
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField fullWidth label="Teléfono" value={form.phone} onChange={onChange("phone")} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth label="Dirección" value={form.address} onChange={onChange("address")} />
            </Grid>

            <Grid item xs={12} sm={4}>
              <TextField fullWidth label="Tax ID" value={form.taxId} onChange={onChange("taxId")} />
            </Grid>
            <Grid item xs={12} sm={4}>
              <TextField select fullWidth label="Tax ID Type" value={form.taxIdType} onChange={onChange("taxIdType")}>
                {TAX_ID_TYPES.map((t) => (
                  <MenuItem key={t} value={t}>
                    {t}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid item xs={12} sm={4}>
              <TextField
                select
                fullWidth
                label="Customer Type"
                value={form.customerType}
                onChange={onChange("customerType")}
              >
                {CUSTOMER_TYPES.map((t) => (
                  <MenuItem key={t} value={t}>
                    {t}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
          </Grid>
        </CardContent>
      </Card>
    </Box>
  );
}
