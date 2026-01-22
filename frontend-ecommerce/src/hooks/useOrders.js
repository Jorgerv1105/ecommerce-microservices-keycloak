import { useAsync } from "./useAsync.js";
import { listOrders } from "../services/orderService.js";

export function useOrders() {
  return useAsync(listOrders, [], { immediate: true });
}
