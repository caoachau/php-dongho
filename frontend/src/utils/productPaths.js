export function getProductSlug(product) {
  return typeof product?.slug === "string" ? product.slug.trim() : "";
}

export function getProductPath(product) {
  const slug = getProductSlug(product);
  return slug
    ? `/products/${encodeURIComponent(slug)}`
    : `/products/by-id/${encodeURIComponent(product.id)}`;
}
