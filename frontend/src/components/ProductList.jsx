import { useEffect, useState } from "react";
import { getProducts } from "../api/products.js";

export default function ProductList() {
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

  return (
    <section
      aria-labelledby="products-heading"
      className="mt-6 rounded-2xl border border-ink/10 bg-white p-6 shadow-sm sm:p-10"
    >
      <h2 id="products-heading" className="text-xl font-semibold text-bronze">
        Sản phẩm
      </h2>

      {result.status === "loading" && (
        <p role="status" className="mt-3">
          Đang tải sản phẩm…
        </p>
      )}

      {result.status === "error" && (
        <div className="mt-3">
          <p role="alert">{result.message}</p>
          <button
            type="button"
            onClick={retry}
            className="mt-4 rounded-lg bg-bronze px-4 py-2 font-medium text-white hover:bg-bronze/90"
          >
            Thử lại
          </button>
        </div>
      )}

      {result.status === "success" &&
        (result.products.length > 0 ? (
          <ul className="mt-3 list-disc space-y-2 pl-5">
            {result.products.map((product) => (
              <li key={product.id}>{product.name}</li>
            ))}
          </ul>
        ) : (
          <p role="status" className="mt-3">
            Chưa có sản phẩm.
          </p>
        ))}
    </section>
  );
}
