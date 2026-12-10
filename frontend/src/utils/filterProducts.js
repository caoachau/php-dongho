export function filterProducts(
  products,
  { query = "", order, categorySlug, categoryId } = {},
) {
  const keyword = query.trim().toLocaleLowerCase("vi");
  const matches = products.filter((product) => {
    const matchesCategory =
      (!categorySlug && categoryId == null) ||
      product.category?.slug === categorySlug ||
      product.category_slug === categorySlug ||
      (categoryId != null &&
        String(product.category_id ?? product.category?.id) ===
          String(categoryId));

    return (
      matchesCategory && product.name.toLocaleLowerCase("vi").includes(keyword)
    );
  });

  if (order === "ascending") {
    matches.sort((first, second) =>
      first.name.localeCompare(second.name, "vi"),
    );
  } else if (order === "descending") {
    matches.sort((first, second) =>
      second.name.localeCompare(first.name, "vi"),
    );
  }

  return matches;
}
