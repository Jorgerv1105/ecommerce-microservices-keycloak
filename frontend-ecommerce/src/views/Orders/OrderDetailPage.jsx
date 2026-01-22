import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Divider,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import PageHeader from "../../components/PageHeader.jsx";
import Loader from "../../components/Loader.jsx";
import { getOrder } from "../../services/orderService.js";
import { formatCurrency, formatDateTime } from "../../utils/format.js";

export default function OrderDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        setLoading(true);
        const o = await getOrder(id);
        if (mounted) setOrder(o);
      } catch (e) {
        if (mounted) setError("No se pudo cargar la orden.");
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => (mounted = false);
  }, [id]);

  if (loading) return <Loader />;

  if (!order) {
    return (
      <Alert severity="warning">
        Orden no encontrada.{" "}
        <Button onClick={() => navigate("/orders")} color="inherit">
          Volver
        </Button>
      </Alert>
    );
  }

  const items = order.items || [];

  return (
    <Box>
      <PageHeader
        title="Detalle de Orden"
        subtitle={`ID: ${order.id}`}
        crumbs={[{ label: "Órdenes", to: "/orders" }, { label: "Detalle" }]}
        right={
          <Button color="inherit" onClick={() => navigate("/orders")}>
            Volver
          </Button>
        }
      />

      {error ? (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      ) : null}

      <Card variant="outlined">
        <CardContent>
          <Stack direction="row" spacing={1} flexWrap="wrap" sx={{ mb: 1 }}>
            <Chip size="small" label={order.status || "CREATED"} color="primary" variant="outlined" />
            <Chip size="small" label={`Cliente: ${order.customerId}`} variant="outlined" />
            <Chip size="small" label={`Creado: ${formatDateTime(order.createdAt)}`} variant="outlined" />
          </Stack>

          <Typography variant="h6" sx={{ fontWeight: 900 }}>
            Total: {formatCurrency(order.total)}
          </Typography>

          <Divider sx={{ my: 2 }} />

          <Typography variant="subtitle1" sx={{ fontWeight: 900, mb: 1 }}>
            Items
          </Typography>

          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Producto</TableCell>
                <TableCell>SKU</TableCell>
                <TableCell align="right">Precio</TableCell>
                <TableCell align="right">Cantidad</TableCell>
                <TableCell align="right">Subtotal</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {items.map((it, idx) => (
                <TableRow key={idx}>
                  <TableCell>{it.productName || it.name || it.productId}</TableCell>
                  <TableCell sx={{ fontFamily: "monospace" }}>{it.sku || "—"}</TableCell>
                  <TableCell align="right">{formatCurrency(it.price)}</TableCell>
                  <TableCell align="right">{it.quantity}</TableCell>
                  <TableCell align="right">{formatCurrency((Number(it.price) || 0) * (Number(it.quantity) || 0))}</TableCell>
                </TableRow>
              ))}
              {!items.length ? (
                <TableRow>
                  <TableCell colSpan={5}>
                    <Typography variant="body2" color="text.secondary">
                      Esta orden no tiene items.
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : null}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </Box>
  );
}
