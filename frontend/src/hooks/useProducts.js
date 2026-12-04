import { useEffect, useState } from "react";
import { getProducts } from "../services/products.js";

export function useProducts() {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState({ status: "loading" });

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;

    getProducts({ signal }).then(
      (products) => {
        if (!signal.aborted) setResult({ status: "success", products });
      },
      (error) => {
        if (!signal.aborted) {
          setResult({ status: "error", message: error.message });
        }
      },
    );

    return () => controller.abort();
  }, [attempt]);

  function retry() {
    setResult({ status: "loading" });
    setAttempt((value) => value + 1);
  }

  return { result, retry };
}
