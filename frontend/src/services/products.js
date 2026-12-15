import apiClient from "./apiClient.js";
import { getCatalogSort } from "../utils/catalogFilters.js";
import { filterProducts } from "../utils/filterProducts.js";
import { getProductSlug } from "../utils/productPaths.js";

export const catalogPageSize = 12;

function isProduct(product) {
  return (
    (typeof product?.id === "number" || typeof product?.id === "string") &&
    typeof product.name === "string" &&
    product.name.trim().length > 0
  );
}

async function requestProducts({ signal, params, headers } = {}) {
  const { data } = await apiClient.get("/products", {
    signal,
    params,
    headers,
  });
  const products = Array.isArray(data) ? data : data?.data;

  if (!Array.isArray(products) || !products.every(isProduct)) {
    throw new Error("API trả về danh sách sản phẩm không hợp lệ.");
  }

  const meta = data?.meta ?? data;
  let pagination;
  if (meta?.last_page != null || meta?.current_page != null) {
    const currentPage = Number(meta.current_page);
    const lastPage = Number(meta.last_page);
    if (
      !Number.isSafeInteger(currentPage) ||
      currentPage < 1 ||
      !Number.isSafeInteger(lastPage) ||
      lastPage < 1
    ) {
      throw new Error("API trả về thông tin phân trang không hợp lệ.");
    }
    const total = meta.total == null ? undefined : Number(meta.total);
    pagination = {
      currentPage,
      lastPage,
      total: Number.isSafeInteger(total) && total >= 0 ? total : undefined,
    };
  }

  return { products, pagination };
}

export async function getProducts({ signal } = {}) {
  const { products } = await requestProducts({ signal });
  return products;
}

export async function getProductPage({
  page,
  query = "",
  order = "default",
  categorySlug,
  categoryId,
  brandSlug,
  brandId,
  minPrice,
  maxPrice,
  gender,
  signal,
}) {
  const { field, direction } = getCatalogSort(order);
  const params = {
    page,
    per_page: catalogPageSize,
    q: query.trim() || undefined,
    category: categoryId == null ? categorySlug || undefined : undefined,
    category_id: categoryId,
    brand: brandId == null ? brandSlug || undefined : undefined,
    brand_id: brandId,
    min_price: minPrice,
    max_price: maxPrice,
    gender: gender || undefined,
    sort: field,
    direction,
  };
  const result = await requestProducts({ signal, params });
  if (result.pagination) return result;

  const matches = filterProducts(result.products, {
    query,
    order,
    categorySlug,
    categoryId,
    brandSlug,
    brandId,
    minPrice,
    maxPrice,
    gender,
  });
  return {
    products: matches.slice(
      (page - 1) * catalogPageSize,
      page * catalogPageSize,
    ),
    pagination: {
      currentPage: page,
      total: matches.length,
      lastPage: Math.max(1, Math.ceil(matches.length / catalogPageSize)),
    },
  };
}

export async function getProductBySlug(slug, { signal, headers } = {}) {
  try {
    const { data } = await apiClient.get(
      `/products/${encodeURIComponent(slug)}`,
      {
        signal,
        headers,
      },
    );
    const product = data?.data ?? data;
    if (!isProduct(product)) {
      throw new Error("API trả về chi tiết sản phẩm không hợp lệ.");
    }
    return { ...product, slug: getProductSlug(product) || slug };
  } catch (error) {
    if ((error?.cause?.response?.status ?? error?.response?.status) === 404) {
      return undefined;
    }
    throw error;
  }
}

export async function findProductById(productId, { signal, headers } = {}) {
  let page = 1;
  let result = await requestProducts({ signal, headers });

  while (true) {
    const product = result.products.find(
      (item) => String(item.id) === productId,
    );
    if (product || page >= (result.pagination?.lastPage ?? 1)) return product;

    page += 1;
    result = await requestProducts({ signal, headers, params: { page } });
    if (result.pagination?.currentPage !== page) return undefined;
  }
}

export async function getProductForPurchase(
  { id, slug },
  { signal, fresh } = {},
) {
  const options = {
    signal,
    headers: fresh ? { "Cache-Control": "no-cache" } : undefined,
  };
  const detail = slug ? await getProductBySlug(slug, options) : undefined;
  if (detail && (!id || String(detail.id) === id)) return detail;
  return id ? findProductById(id, options) : undefined;
}
