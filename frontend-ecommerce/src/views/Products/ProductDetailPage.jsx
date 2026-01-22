import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Alert, Box, Button, Card, CardContent, Chip, Grid, Stack, Typography } from "@mui/material";
import PageHeader from "../../components/PageHeader.jsx";
import Loader from "../../components/Loader.jsx";
import { getProduct } from "../../services/productService.js";
import { formatCurrency } from "../../utils/format.js";

export default function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        setLoading(true);
        const p = await getProduct(id);
        if (mounted) setProduct(p);
      } catch (e) {
        if (mounted) setError("No se pudo cargar el producto.");
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, [id]);

  if (loading) return <Loader />;

  if (!product) {
    return (
      <Alert severity="warning">
        Producto no encontrado.{" "}
        <Button onClick={() => navigate("/products")} color="inherit">
          Volver
        </Button>
      </Alert>
    );
  }

  return (
    <Box>
      <PageHeader
        title="Detalle de Producto"
        subtitle={`SKU: ${product.sku}`}
        crumbs={[{ label: "Productos", to: "/products" }, { label: "Detalle" }]}
        right={
          <Button color="inherit" onClick={() => navigate("/products")}>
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
          <Stack direction="row" spacing={1} sx={{ mb: 2 }} flexWrap="wrap">
            <Chip size="small" label={product.category} />
            <Chip size="small" label={product.status || "AVAILABLE"} color="primary" variant="outlined" />
            <Chip
              size="small"
              label={product.lowStock ? "Bajo stock" : "Stock OK"}
              color={product.lowStock ? "warning" : "success"}
              variant="outlined"
            />
          </Stack>

          <Typography variant="h6" sx={{ fontWeight: 900 }}>
            {product.name}
          </Typography>
          {product.description ? (
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
              {product.description}
            </Typography>
          ) : null}

          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12} sm={4}>
              <Typography variant="caption" color="text.secondary">
                Precio
              </Typography>
              <Typography sx={{ fontWeight: 800 }}>{formatCurrency(product.price)}</Typography>
            </Grid>
            <Grid item xs={12} sm={4}>
              <Typography variant="caption" color="text.secondary">
                Stock
              </Typography>
              <Typography sx={{ fontWeight: 800 }}>{product.stock}</Typography>
            </Grid>
            <Grid item xs={12} sm={4}>
              <Typography variant="caption" color="text.secondary">
                ID
              </Typography>
              <Typography sx={{ fontFamily: "monospace" }}>{product.id}</Typography>
            </Grid>
          </Grid>
        </CardContent>
      </Card>
    </Box>
  );
}
