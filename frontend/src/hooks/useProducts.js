import { useEffect, useMemo, useState } from "react";
import {
  findProductById,
  getProductBySlug,
  getProductPage,
  getProducts,
} from "../services/products.js";

async function loadProducts(options) {
  if (options.slug !== undefined) {
    return { product: await getProductBySlug(options.slug, options) };
  }
  if (options.productId !== undefined) {
    return { product: await findProductById(options.productId, options) };
  }
  if (options.page !== undefined) return getProductPage(options);
  return { products: await getProducts(options) };
}

export function useProducts({
  page,
  query,
  order,
  categorySlug,
  categoryId,
  brandSlug,
  brandId,
  minPrice,
  maxPrice,
  gender,
  slug,
  productId,
  enabled = true,
} = {}) {
  const options = useMemo(
    () => ({
      page,
      query,
      order,
      categorySlug,
      categoryId,
      brandSlug,
      brandId,
      minPrice,
      maxPrice,
      gender,
      slug,
      productId,
    }),
    [
      page,
      query,
      order,
      categorySlug,
      categoryId,
      brandSlug,
      brandId,
      minPrice,
      maxPrice,
      gender,
      slug,
      productId,
    ],
  );
  const [attempt, setAttempt] = useState(0);
  const [response, setResponse] = useState(null);

  useEffect(() => {
    if (!enabled) return;

    const controller = new AbortController();
    const { signal } = controller;

    function save(result) {
      if (!signal.aborted) setResponse({ options, attempt, result });
    }

    loadProducts({ ...options, signal }).then(
      (data) => save({ status: "success", ...data }),
      (error) => save({ status: "error", message: error.message }),
    );

    return () => controller.abort();
  }, [options, attempt, enabled]);

  function retry() {
    setAttempt((value) => value + 1);
  }

  const sameOptions = response?.options === options;
  const result =
    enabled && sameOptions && response.attempt === attempt
      ? response.result
      : { status: "loading" };
  const retryMessage =
    sameOptions &&
    response.attempt !== attempt &&
    response.result.status === "error"
      ? response.result.message
      : undefined;

  return { result, retry, retryMessage };
}
