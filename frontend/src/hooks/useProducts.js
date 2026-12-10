import { useEffect, useMemo, useState } from "react";
import {
  findProduct,
  getProductPage,
  getProducts,
} from "../services/products.js";

async function loadProducts(options) {
  if (options.productId !== undefined) {
    return { product: await findProduct(options.productId, options) };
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
  productId,
} = {}) {
  const options = useMemo(
    () => ({ page, query, order, categorySlug, categoryId, productId }),
    [page, query, order, categorySlug, categoryId, productId],
  );
  const [attempt, setAttempt] = useState(0);
  const [response, setResponse] = useState(null);

  useEffect(() => {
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
  }, [options, attempt]);

  function retry() {
    setAttempt((value) => value + 1);
  }

  const result =
    response?.options === options && response.attempt === attempt
      ? response.result
      : { status: "loading" };

  return { result, retry };
}
