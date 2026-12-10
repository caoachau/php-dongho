import { useEffect, useState } from "react";
import { getCatalogOptions } from "../services/catalogOptions.js";

export function useCatalogOptions(collection) {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState({ status: "loading" });

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;

    getCatalogOptions(collection, { signal }).then(
      (options) => {
        if (!signal.aborted) setResult({ status: "success", options });
      },
      (error) => {
        if (!signal.aborted)
          setResult({ status: "error", message: error.message });
      },
    );

    return () => controller.abort();
  }, [attempt, collection]);

  function retry() {
    setResult({ status: "loading" });
    setAttempt((value) => value + 1);
  }

  return { result, retry };
}
