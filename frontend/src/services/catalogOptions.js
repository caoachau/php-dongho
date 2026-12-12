import apiClient from "./apiClient.js";

const labels = { categories: "danh mục", brands: "thương hiệu" };

export async function getCatalogOptions(collection, { signal } = {}) {
  const { data } = await apiClient.get(`/${collection}`, { signal });
  const options = Array.isArray(data) ? data : data?.data;

  if (
    !Array.isArray(options) ||
    !options.every(
      (option) =>
        (typeof option?.id === "number" || typeof option?.id === "string") &&
        typeof option.slug === "string" &&
        option.slug.trim() &&
        typeof option.name === "string" &&
        option.name.trim(),
    )
  ) {
    throw new Error(`API trả về ${labels[collection]} không hợp lệ.`);
  }

  return options;
}
