import apiClient, { getCsrfCookie } from "./apiClient.js";

const credentials = { withCredentials: true, withXSRFToken: true };

export async function getAdminProducts(params, signal) {
  const { data } = await apiClient.get("/admin/products", {
    ...credentials,
    params,
    signal,
  });
  if (!Array.isArray(data?.data) || !data.meta)
    throw new Error("Danh sách sản phẩm không hợp lệ.");
  return data;
}

export async function getAdminProductOptions(signal) {
  const [categories, brands] = await Promise.all([
    apiClient.get("/admin/categories", { ...credentials, signal }),
    apiClient.get("/admin/brands", { ...credentials, signal }),
  ]);
  if (
    !Array.isArray(categories.data?.data) ||
    !Array.isArray(brands.data?.data)
  )
    throw new Error("Không thể tải bộ lọc sản phẩm.");
  return { categories: categories.data.data, brands: brands.data.data };
}

export async function getAdminProduct(id, signal) {
  const { data } = await apiClient.get(
    `/admin/products/${encodeURIComponent(id)}`,
    { ...credentials, signal },
  );
  if (!data?.data?.id) throw new Error("Thông tin sản phẩm từ máy chủ không hợp lệ.");
  return data.data;
}

export async function setAdminProductStatus(id, status) {
  await getCsrfCookie();
  const { data } = await apiClient.patch(
    `/admin/products/${encodeURIComponent(id)}`,
    { status },
    credentials,
  );
  return data.data;
}

export async function saveAdminProduct(id, fields) {
  await getCsrfCookie();
  const { data } =
    id == null
      ? await apiClient.post("/admin/products", fields, credentials)
      : await apiClient.patch(
          `/admin/products/${encodeURIComponent(id)}`,
          fields,
          credentials,
        );
  if (!data?.data?.id)
    throw new Error(
      "Máy chủ chưa xác nhận lưu sản phẩm. Vui lòng kiểm tra lại danh sách.",
    );
  return data.data;
}
