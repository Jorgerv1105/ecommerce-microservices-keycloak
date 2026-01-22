import { api } from "./api.js";

export async function loginPrueba(username, password) {
  const { data } = await api.post("/security/loginPrueba", { username, password });
  return data; // { token, user }
}
