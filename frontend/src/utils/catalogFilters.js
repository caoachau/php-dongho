import { getNonNegativeNumber } from "./productValues.js";

export const catalogGenders = [
  { value: "male", label: "Nam" },
  { value: "female", label: "Nữ" },
  { value: "unisex", label: "Unisex" },
];

export const catalogSorts = [
  { value: "default", label: "Mặc định" },
  {
    value: "newest",
    label: "Mới nhất",
    field: "created_at",
    direction: "desc",
  },
  {
    value: "price-asc",
    label: "Giá từ thấp đến cao",
    field: "price",
    direction: "asc",
  },
  {
    value: "price-desc",
    label: "Giá từ cao đến thấp",
    field: "price",
    direction: "desc",
  },
  { value: "ascending", label: "Tên A–Z", field: "name", direction: "asc" },
  { value: "descending", label: "Tên Z–A", field: "name", direction: "desc" },
];

export function getCatalogSort(value) {
  return catalogSorts.find((sort) => sort.value === value) ?? catalogSorts[0];
}

function parsePrice(value) {
  const text = String(value ?? "").trim();
  if (!text) return undefined;
  if (!/^(?:\d+(?:[.,]\d*)?|[.,]\d+)(?:e[+-]?\d+)?$/i.test(text)) return null;
  return getNonNegativeNumber(text.replace(",", "."));
}

export function validatePriceRange(min, max) {
  const minPrice = parsePrice(min);
  const maxPrice = parsePrice(max);
  const minError = minPrice === null ? "Nhập giá từ 0 trở lên." : undefined;
  let maxError = maxPrice === null ? "Nhập giá từ 0 trở lên." : undefined;

  if (minPrice != null && maxPrice != null && minPrice > maxPrice) {
    maxError = "Giá tối đa phải lớn hơn hoặc bằng giá tối thiểu.";
  }

  return {
    minPrice,
    maxPrice,
    minError,
    maxError,
    valid: !minError && !maxError,
  };
}
