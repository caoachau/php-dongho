import { getNonNegativeNumber } from "./productValues.js";
import { getCatalogSort } from "./catalogFilters.js";

function matchesRelation(product, relation, slug, id) {
  const related = product[relation];
  return (
    (!slug && id == null) ||
    (slug &&
      (related?.slug === slug || product[`${relation}_slug`] === slug)) ||
    (id != null &&
      String(product[`${relation}_id`] ?? related?.id) === String(id))
  );
}

function matchesPrice(product, minPrice, maxPrice) {
  if (minPrice == null && maxPrice == null) return true;

  const price = getNonNegativeNumber(product.price);
  return (
    price !== null &&
    (minPrice == null || price >= minPrice) &&
    (maxPrice == null || price <= maxPrice)
  );
}

function numericSortValue(product, field) {
  if (field === "price") return getNonNegativeNumber(product.price);
  const time =
    typeof product.created_at === "string"
      ? Date.parse(product.created_at)
      : NaN;
  return Number.isFinite(time) ? time : null;
}

export function filterProducts(
  products,
  {
    query = "",
    order,
    categorySlug,
    categoryId,
    brandSlug,
    brandId,
    minPrice,
    maxPrice,
    gender,
  } = {},
) {
  const keyword = query.trim().toLocaleLowerCase("vi");
  const matches = products.filter(
    (product) =>
      matchesRelation(product, "category", categorySlug, categoryId) &&
      matchesRelation(product, "brand", brandSlug, brandId) &&
      (!gender || product.gender === gender) &&
      matchesPrice(product, minPrice, maxPrice) &&
      (product.name.toLocaleLowerCase("vi").includes(keyword) ||
        (typeof product.sku === "string" &&
          product.sku.toLocaleLowerCase("vi").includes(keyword))),
  );

  const { field, direction } = getCatalogSort(order);
  const multiplier = direction === "desc" ? -1 : 1;

  if (field === "name") {
    matches.sort(
      (first, second) =>
        multiplier * first.name.localeCompare(second.name, "vi"),
    );
  } else if (field) {
    matches.sort((first, second) => {
      const left = numericSortValue(first, field);
      const right = numericSortValue(second, field);
      if (left === null) return right === null ? 0 : 1;
      if (right === null) return -1;
      return multiplier * (left - right);
    });
  }

  return matches;
}
