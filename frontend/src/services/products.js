import apiClient from "./apiClient.js";

function isProduct(product) {
  return (
    (typeof product?.id === "number" || typeof product?.id === "string") &&
    typeof product.name === "string" &&
    product.name.trim().length > 0
  );
}

export async function getProducts({ signal } = {}) {
  const { data } = await apiClient.get("/products", { signal });
  const products = Array.isArray(data) ? data : data?.data;

  if (!Array.isArray(products) || !products.every(isProduct)) {
    throw new Error("API trả về danh sách sản phẩm không hợp lệ.");
  }

  return products;
}
