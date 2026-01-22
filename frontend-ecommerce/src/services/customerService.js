import { api } from "./api.js";

export async function listCustomers() {
  const { data } = await api.get("/v1/customers");
  return data;
}

export async function getCustomer(id) {
  const { data } = await api.get(`/v1/customers/${id}`);
  return data;
}

export async function createCustomer(payload) {
  const { data } = await api.post("/v1/customers", payload);
  return data;
}

export async function updateCustomer(id, payload) {
  const { data } = await api.put(`/v1/customers/${id}`, payload);
  return data;
}

export async function deleteCustomer(id) {
  const { data } = await api.delete(`/v1/customers/${id}`);
  return data;
}
