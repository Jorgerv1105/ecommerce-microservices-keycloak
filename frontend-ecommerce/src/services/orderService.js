import { api } from "./api.js";

export async function listOrders() {
  const { data } = await api.get("/v1/orders");
  return data;
}

export async function getOrder(id) {
  const { data } = await api.get(`/v1/orders/${id}`);
  return data;
}

export async function createOrder(payload) {
  const { data } = await api.post("/v1/orders", payload);
  return data;
}
