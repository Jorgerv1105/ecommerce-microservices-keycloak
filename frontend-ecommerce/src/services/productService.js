import { api } from "./api.js";

export async function listProducts() {
  const { data } = await api.get("/v1/products");
  return data;
}

export async function getProduct(id) {
  const { data } = await api.get(`/v1/products/${id}`);
  return data;
}

export async function createProduct(payload) {
  const { data } = await api.post("/v1/products", payload);
  return data;
}

export async function updateProduct(id, payload) {
  const { data } = await api.put(`/v1/products/${id}`, payload);
  return data;
}

export async function deleteProduct(id) {
  const { data } = await api.delete(`/v1/products/${id}`);
  return data;
}
