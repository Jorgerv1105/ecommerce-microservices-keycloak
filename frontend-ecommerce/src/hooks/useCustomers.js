import { useAsync } from "./useAsync.js";
import { listCustomers } from "../services/customerService.js";

export function useCustomers() {
  return useAsync(listCustomers, [], { immediate: true });
}
