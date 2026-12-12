import { getNonNegativeNumber } from "./productValues.js";

function resolveImageUrl(value) {
  const image = typeof value === "string" ? value.trim() : "";
  if (!image) return undefined;
  if (/^https?:\/\//i.test(image)) return image;

  const path = image.replace(/^\/+/, "");
  const storagePath = path.startsWith("storage/")
    ? `/${path}`
    : `/storage/${path}`;
  const apiBase = import.meta.env?.VITE_API_BASE_URL;

  return /^https?:\/\//i.test(apiBase)
    ? new URL(storagePath, apiBase).href
    : storagePath;
}

function imagePath(image) {
  if (typeof image === "string") return image;
  return [image?.image_path, image?.image_url, image?.url].find(
    (path) => typeof path === "string" && path.trim(),
  );
}

function imageOrder(image) {
  return getNonNegativeNumber(image?.sort_order) ?? Number.MAX_SAFE_INTEGER;
}

export function getProductImages(product) {
  const images = Array.isArray(product.images)
    ? [...product.images].sort(
        (first, second) => imageOrder(first) - imageOrder(second),
      )
    : [];
  const primary = images.filter((image) =>
    [true, 1, "1", "true"].includes(image?.is_primary),
  );
  const paths = [
    imagePath(product.primary_image),
    ...primary.map(imagePath),
    product.image_url,
    ...images.map(imagePath),
  ];

  return [...new Set(paths.map(resolveImageUrl).filter(Boolean))];
}

export function getProductImageUrl(product) {
  return resolveImageUrl(product.image_url) ?? getProductImages(product)[0];
}
