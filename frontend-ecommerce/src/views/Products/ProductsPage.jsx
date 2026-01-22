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
import RefreshIcon from "@mui/icons-material/Refresh";
import AddIcon from "@mui/icons-material/Add";
import SearchIcon from "@mui/icons-material/Search";
import Inventory2Icon from "@mui/icons-material/Inventory2";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";

import PageHeader from "../../components/PageHeader.jsx";
import StatCard from "../../components/StatCard.jsx";
import EmptyState from "../../components/EmptyState.jsx";
import { useAsync } from "../../hooks/useAsync.js";
import { createProduct, listProducts } from "../../services/productService.js";
import { formatCurrency } from "../../utils/format.js";

const CATEGORIES = ["ELECTRONICS", "CLOTHING", "HOME", "SPORTS", "BOOKS", "BEAUTY"];

function CreateProductDialog({ open, onClose, onCreated }) {
  const [form, setForm] = useState({
    sku: "",
    name: "",
    description: "",
    price: "",
    stock: "",
    category: "ELECTRONICS",
  });
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState(null);

  const onChange = (key) => (e) => setForm((s) => ({ ...s, [key]: e.target.value }));

  const submit = async () => {
    setErr(null);
    setSaving(true);
    try {
      const payload = {
        sku: form.sku.trim(),
        name: form.name.trim(),
        description: form.description?.trim() || null,
        price: Number(form.price),
        stock: Number(form.stock),
        category: form.category,
      };
      const created = await createProduct(payload);
      onCreated?.(created);
      onClose();
      setForm({ sku: "", name: "", description: "", price: "", stock: "", category: "ELECTRONICS" });
    } catch (e) {
      setErr("No se pudo crear el producto. Revisa los campos (y que el SKU no exista).");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>Nuevo producto</DialogTitle>
      <DialogContent dividers>
        {err ? (
          <Alert severity="error" sx={{ mb: 2 }}>
            {err}
          </Alert>
        ) : null}

        <Grid container spacing={2}>
          <Grid item xs={12} sm={5}>
            <TextField label="SKU" value={form.sku} onChange={onChange("sku")} fullWidth />
          </Grid>
          <Grid item xs={12} sm={7}>
            <TextField label="Nombre" value={form.name} onChange={onChange("name")} fullWidth />
          </Grid>
          <Grid item xs={12}>
            <TextField
              label="Descripción"
              value={form.description}
              onChange={onChange("description")}
              fullWidth
              multiline
              minRows={2}
            />
          </Grid>
          <Grid item xs={12} sm={4}>
            <TextField label="Precio" value={form.price} onChange={onChange("price")} type="number" fullWidth />
          </Grid>
          <Grid item xs={12} sm={4}>
            <TextField label="Stock" value={form.stock} onChange={onChange("stock")} type="number" fullWidth />
          </Grid>
          <Grid item xs={12} sm={4}>
            <TextField select label="Categoría" value={form.category} onChange={onChange("category")} fullWidth>
              {CATEGORIES.map((c) => (
                <MenuItem key={c} value={c}>
                  {c}
                </MenuItem>
              ))}
            </TextField>
          </Grid>
        </Grid>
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

export default function ProductsPage() {
  const navigate = useNavigate();
  const { data, loading, error, run, setData } = useAsync(listProducts, [], { immediate: true });

  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("ALL");
  const [openCreate, setOpenCreate] = useState(false);

  const products = data || [];

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter((p) => {
      const matchesQuery =
        !q ||
        String(p.sku || "").toLowerCase().includes(q) ||
        String(p.name || "").toLowerCase().includes(q) ||
        String(p.category || "").toLowerCase().includes(q);

      const matchesCategory = category === "ALL" ? true : p.category === category;
      return matchesQuery && matchesCategory;
    });
  }, [products, query, category]);

  const stats = useMemo(() => {
    const total = products.length;
    const low = products.filter((p) => p.lowStock).length;
    const out = products.filter((p) => Number(p.stock) <= 0).length;
    return { total, low, out };
  }, [products]);

  const onCreated = (created) => {
    // Agrega al inicio de la lista
    setData([created, ...(products || [])]);
  };

  return (
    <Box>
      <PageHeader
        title="Catálogo de Productos"
        subtitle="Consulta, filtra y crea productos."
        crumbs={[{ label: "Panel", to: "/products" }, { label: "Productos" }]}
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
          <StatCard label="Total" value={stats.total} icon={<Inventory2Icon />} />
        </Grid>
        <Grid item xs={12} sm={4}>
          <StatCard label="Bajo stock" value={stats.low} icon={<WarningAmberIcon />} />
        </Grid>
        <Grid item xs={12} sm={4}>
          <StatCard label="Sin stock" value={stats.out} icon={<WarningAmberIcon />} />
        </Grid>
      </Grid>

      <Card variant="outlined">
        <CardContent>
          <Stack direction={{ xs: "column", sm: "row" }} gap={1.5} sx={{ mb: 2 }}>
            <TextField
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar por SKU, nombre o categoría…"
              fullWidth
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon fontSize="small" />
                  </InputAdornment>
                ),
              }}
            />
            <TextField
              select
              label="Categoría"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              sx={{ width: { xs: "100%", sm: 220 } }}
            >
              <MenuItem value="ALL">Todas</MenuItem>
              {CATEGORIES.map((c) => (
                <MenuItem key={c} value={c}>
                  {c}
                </MenuItem>
              ))}
            </TextField>
          </Stack>

          {loading ? (
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>SKU</TableCell>
                  <TableCell>Nombre</TableCell>
                  <TableCell>Categoría</TableCell>
                  <TableCell align="right">Precio</TableCell>
                  <TableCell align="right">Stock</TableCell>
                  <TableCell>Estado</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {Array.from({ length: 6 }).map((_, i) => (
                  <TableRow key={i}>
                    {Array.from({ length: 6 }).map((__, j) => (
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
              title="No hay productos para mostrar"
              subtitle="Crea uno nuevo o revisa filtros/búsqueda."
              actionLabel="Actualizar"
              onAction={() => run()}
            />
          ) : (
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>SKU</TableCell>
                  <TableCell>Nombre</TableCell>
                  <TableCell>Categoría</TableCell>
                  <TableCell align="right">Precio</TableCell>
                  <TableCell align="right">Stock</TableCell>
                  <TableCell>Estado</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filtered.map((p) => (
                  <TableRow key={p.id} hover onClick={() => navigate(`/products/${p.id}`)} sx={{ cursor: "pointer" }}>
                    <TableCell sx={{ fontFamily: "monospace" }}>{p.sku}</TableCell>
                    <TableCell>
                      <Typography sx={{ fontWeight: 800 }}>{p.name}</Typography>
                      {p.description ? (
                        <Typography variant="caption" color="text.secondary">
                          {p.description}
                        </Typography>
                      ) : null}
                    </TableCell>
                    <TableCell>
                      <Chip size="small" label={p.category} />
                    </TableCell>
                    <TableCell align="right">{formatCurrency(p.price)}</TableCell>
                    <TableCell align="right">
                      <Chip
                        size="small"
                        label={p.stock}
                        color={Number(p.stock) <= 0 ? "error" : p.lowStock ? "warning" : "success"}
                        variant="outlined"
                      />
                    </TableCell>
                    <TableCell>
                      <Chip size="small" label={p.status || "AVAILABLE"} color="primary" variant="outlined" />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <CreateProductDialog open={openCreate} onClose={() => setOpenCreate(false)} onCreated={onCreated} />
    </Box>
  );
}
