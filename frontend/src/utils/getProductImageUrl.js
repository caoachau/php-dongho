export function getProductImageUrl(product) {
  const images = Array.isArray(product.images) ? product.images : [];
  const paths = [
    product.image_url,
    product.primary_image?.image_path,
    images.find((image) => image?.is_primary && image.image_path)?.image_path,
    ...images.map((image) => image?.image_path),
  ];
  const image = paths
    .find((path) => typeof path === "string" && path.trim())
    ?.trim();
  if (!image) return undefined;
  if (/^https?:\/\//i.test(image)) return image;

  const path = image.replace(/^\/+/, "");
  const storagePath = path.startsWith("storage/")
    ? `/${path}`
    : `/storage/${path}`;
  const apiBase = import.meta.env.VITE_API_BASE_URL;

  return /^https?:\/\//i.test(apiBase)
    ? new URL(storagePath, apiBase).href
    : storagePath;
}
