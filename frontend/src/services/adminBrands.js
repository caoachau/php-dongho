import apiClient, { getCsrfCookie } from "./apiClient.js";

const credentials = { withCredentials: true, withXSRFToken: true };
export async function getAdminBrands({ signal } = {}) {
  const { data } = await apiClient.get("/admin/brands", {
    ...credentials,
    signal,
  });
  if (!Array.isArray(data?.data))
    throw new Error("Danh sách thương hiệu từ máy chủ không hợp lệ.");
  return data.data;
}
export async function saveAdminBrand(id, fields) {
  await getCsrfCookie();
  const { data } =
    id == null
      ? await apiClient.post("/admin/brands", fields, credentials)
      : await apiClient.patch(
          `/admin/brands/${encodeURIComponent(id)}`,
          fields,
          credentials,
        );
  if (!data?.data?.id)
    throw new Error(
      "Máy chủ chưa xác nhận thương hiệu đã lưu. Vui lòng tải lại danh sách.",
    );
  return data.data;
}
