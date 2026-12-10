import apiClient from "./apiClient.js";

export async function getCategories({ signal } = {}) {
  const { data } = await apiClient.get("/categories", { signal });
  const categories = Array.isArray(data) ? data : data?.data;

  if (
    !Array.isArray(categories) ||
    !categories.every(
      (category) =>
        (typeof category?.id === "number" ||
          typeof category?.id === "string") &&
        typeof category.slug === "string" &&
        category.slug.trim() &&
        typeof category.name === "string" &&
        category.name.trim(),
    )
  ) {
    throw new Error("API trả về danh mục không hợp lệ.");
  }

  return categories;
}
