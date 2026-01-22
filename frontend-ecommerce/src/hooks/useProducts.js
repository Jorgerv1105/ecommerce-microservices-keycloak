import { useAsync } from "./useAsync.js";
import { listProducts } from "../services/productService.js";

export function useProducts() {
  return useAsync(listProducts, [], { immediate: true });
}
