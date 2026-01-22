import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Alert,
  Autocomplete,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Divider,
  Grid,
  IconButton,
  InputAdornment,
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
import ShoppingCartIcon from "@mui/icons-material/ShoppingCart";
import ReceiptLongIcon from "@mui/icons-material/ReceiptLong";

import PageHeader from "../../components/PageHeader.jsx";
import StatCard from "../../components/StatCard.jsx";
import EmptyState from "../../components/EmptyState.jsx";

import { useOrders } from "../../hooks/useOrders.js";
import { createOrder } from "../../services/orderService.js";
import { listProducts } from "../../services/productService.js";
import { listCustomers } from "../../services/customerService.js";
import { formatCurrency, formatDateTime } from "../../utils/format.js";

export default function OrdersPage() {
  const navigate = useNavigate();
  const { data, loading, error, run, setData } = useOrders();
  const orders = data || [];

  const [query, setQuery] = useState("");
  const [creating, setCreating] = useState(false);
  const [createErr, setCreateErr] = useState(null);

  // combos
  const [products, setProducts] = useState([]);
  const [customers, setCustomers] = useState([]);

  const [customer, setCustomer] = useState(null);
  const [product, setProduct] = useState(null);
  const [qty, setQty] = useState(1);
  const [items, setItems] = useState([]);

  useEffect(() => {
    (async () => {
      try {
        const [p, c] = await Promise.all([listProducts(), listCustomers()]);
        setProducts(p || []);
        setCustomers(c || []);
      } catch {
        // si falla, solo deja los ids manuales
      }
    })();
  }, []);

  const stats = useMemo(() => {
    const total = orders.length;
    const totalItems = orders.reduce((acc, o) => acc + (o.items?.length || 0), 0);
    return { total, totalItems };
  }, [orders]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return orders;
    return orders.filter((o) => String(o.id).includes(q) || String(o.status || "").toLowerCase().includes(q));
  }, [orders, query]);

  const addItem = () => {
    if (!product || qty <= 0) return;
    setItems((prev) => {
      const existing = prev.find((x) => x.productId === product.id);
      if (existing) {
        return prev.map((x) => (x.productId === product.id ? { ...x, quantity: x.quantity + Number(qty) } : x));
      }
      return [
        ...prev,
        {
          productId: product.id,
          sku: product.sku,
          name: product.name,
          price: Number(product.price) || 0,
          quantity: Number(qty),
        },
      ];
    });
    setProduct(null);
    setQty(1);
  };

  const removeItem = (productId) => setItems((prev) => prev.filter((x) => x.productId !== productId));

  const cartTotal = useMemo(() => items.reduce((acc, it) => acc + it.price * it.quantity, 0), [items]);

  const submitOrder = async () => {
    setCreateErr(null);
    if (!customer || items.length === 0) {
      setCreateErr("Selecciona un cliente y agrega al menos 1 producto.");
      return;
    }
    setCreating(true);
    try {
      const payload = {
        customerId: customer.id,
        items: items.map((i) => ({ productId: i.productId, quantity: i.quantity })),
      };
      const created = await createOrder(payload);
      setData([created, ...(orders || [])]);
      setItems([]);
      setCustomer(null);
    } catch (e) {
      setCreateErr("No se pudo crear la orden. Revisa el cliente, items y stock.");
    } finally {
      setCreating(false);
    }
  };

  return (
    <Box>
      <PageHeader
        title="Órdenes"
        subtitle="Crear y listar órdenes (Order microservice)."
        crumbs={[{ label: "Panel", to: "/products" }, { label: "Órdenes" }]}
        right={
          <Tooltip title="Actualizar">
            <IconButton onClick={() => run()} disabled={loading}>
              <RefreshIcon />
            </IconButton>
          </Tooltip>
        }
      />

      {error ? (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      ) : null}

      <Grid container spacing={2} sx={{ mb: 2 }}>
        <Grid item xs={12} sm={6}>
          <StatCard label="Total órdenes" value={stats.total} icon={<ReceiptLongIcon />} />
        </Grid>
        <Grid item xs={12} sm={6}>
          <StatCard label="Items totales" value={stats.totalItems} icon={<ShoppingCartIcon />} />
        </Grid>
      </Grid>

      <Grid container spacing={2}>
        <Grid item xs={12} lg={5}>
          <Card variant="outlined">
            <CardContent>
              <Typography variant="subtitle1" sx={{ fontWeight: 900, mb: 1 }}>
                Crear orden
              </Typography>

              {createErr ? (
                <Alert severity="error" sx={{ mb: 2 }}>
                  {createErr}
                </Alert>
              ) : null}

              <Stack spacing={1.5}>
                <Autocomplete
                  options={customers}
                  value={customer}
                  onChange={(_, v) => setCustomer(v)}
                  getOptionLabel={(c) => (c ? `${c.customerCode || ""} - ${c.name || ""}` : "")}
                  renderInput={(params) => <TextField {...params} label="Cliente" placeholder="Selecciona cliente" />}
                  isOptionEqualToValue={(a, b) => a.id === b.id}
                />

                <Stack direction={{ xs: "column", sm: "row" }} gap={1}>
                  <Autocomplete
                    sx={{ flex: 1 }}
                    options={products}
                    value={product}
                    onChange={(_, v) => setProduct(v)}
                    getOptionLabel={(p) => (p ? `${p.sku || ""} - ${p.name || ""}` : "")}
                    renderInput={(params) => (
                      <TextField {...params} label="Producto" placeholder="Selecciona producto" />
                    )}
                    isOptionEqualToValue={(a, b) => a.id === b.id}
                  />
                  <TextField
                    label="Cantidad"
                    type="number"
                    value={qty}
                    onChange={(e) => setQty(Number(e.target.value))}
                    sx={{ width: { xs: "100%", sm: 140 } }}
                    inputProps={{ min: 1 }}
                  />
                  <Button variant="outlined" startIcon={<AddIcon />} onClick={addItem} sx={{ minWidth: 120 }}>
                    Agregar
                  </Button>
                </Stack>

                {items.length ? (
                  <Box>
                    <Divider sx={{ my: 1.5 }} />
                    <Typography variant="subtitle2" sx={{ fontWeight: 800, mb: 1 }}>
                      Carrito
                    </Typography>

                    <Stack spacing={1}>
                      {items.map((it) => (
                        <Stack
                          key={it.productId}
                          direction="row"
                          alignItems="center"
                          justifyContent="space-between"
                          gap={1}
                          sx={{
                            p: 1.25,
                            border: "1px solid",
                            borderColor: "divider",
                            borderRadius: 2,
                            bgcolor: "background.default",
                          }}
                        >
                          <Box sx={{ minWidth: 0 }}>
                            <Typography sx={{ fontWeight: 800 }} noWrap>
                              {it.name}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              {it.sku} • {it.quantity} × {formatCurrency(it.price)}
                            </Typography>
                          </Box>
                          <Stack direction="row" spacing={1} alignItems="center">
                            <Chip size="small" label={formatCurrency(it.price * it.quantity)} />
                            <Button size="small" color="error" onClick={() => removeItem(it.productId)}>
                              Quitar
                            </Button>
                          </Stack>
                        </Stack>
                      ))}
                    </Stack>

                    <Stack direction="row" justifyContent="space-between" sx={{ mt: 1.5 }}>
                      <Typography variant="subtitle2" sx={{ fontWeight: 900 }}>
                        Total
                      </Typography>
                      <Typography variant="subtitle2" sx={{ fontWeight: 900 }}>
                        {formatCurrency(cartTotal)}
                      </Typography>
                    </Stack>
                  </Box>
                ) : (
                  <Alert severity="info">Agrega productos para armar la orden.</Alert>
                )}

                <Button variant="contained" onClick={submitOrder} disabled={creating}>
                  {creating ? "Creando..." : "Crear orden"}
                </Button>
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} lg={7}>
          <Card variant="outlined">
            <CardContent>
              <Stack direction={{ xs: "column", sm: "row" }} gap={1.5} sx={{ mb: 2 }}>
                <TextField
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Buscar por ID o estado…"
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
                      <TableCell>ID</TableCell>
                      <TableCell>Estado</TableCell>
                      <TableCell align="right">Items</TableCell>
                      <TableCell align="right">Total</TableCell>
                      <TableCell>Creado</TableCell>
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
                  title="No hay órdenes"
                  subtitle="Crea una orden para verla aquí."
                  actionLabel="Actualizar"
                  onAction={() => run()}
                />
              ) : (
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>ID</TableCell>
                      <TableCell>Estado</TableCell>
                      <TableCell align="right">Items</TableCell>
                      <TableCell align="right">Total</TableCell>
                      <TableCell>Creado</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {filtered.map((o) => (
                      <TableRow key={o.id} hover onClick={() => navigate(`/orders/${o.id}`)} sx={{ cursor: "pointer" }}>
                        <TableCell sx={{ fontFamily: "monospace" }}>{o.id}</TableCell>
                        <TableCell>
                          <Chip size="small" label={o.status || "CREATED"} color="primary" variant="outlined" />
                        </TableCell>
                        <TableCell align="right">{o.items?.length || 0}</TableCell>
                        <TableCell align="right">{formatCurrency(o.total)}</TableCell>
                        <TableCell>{formatDateTime(o.createdAt)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}
