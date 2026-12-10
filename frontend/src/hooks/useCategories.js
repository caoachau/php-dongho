import { useEffect, useState } from "react";
import { getCategories } from "../services/categories.js";

export function useCategories() {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState({ status: "loading" });

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;

    getCategories({ signal }).then(
      (categories) => {
        if (!signal.aborted) setResult({ status: "success", categories });
      },
      (error) => {
        if (!signal.aborted)
          setResult({ status: "error", message: error.message });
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
