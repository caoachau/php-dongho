import { useId, useState } from "react";
import { useProducts } from "../hooks/useProducts.js";
import ProductCard from "./ProductCard.jsx";
import Button from "./ui/Button.jsx";
import Input from "./ui/Input.jsx";
import Select from "./ui/Select.jsx";

function filterProducts(products, query, order) {
  const keyword = query.trim().toLocaleLowerCase("vi");
  const matches = products.filter((product) =>
    product.name.toLocaleLowerCase("vi").includes(keyword),
  );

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

export default function ProductList() {
  const headingId = useId();
  const { result, retry } = useProducts();
  const [query, setQuery] = useState("");
  const [order, setOrder] = useState("default");
  const loading = result.status === "loading";
  const failed = result.status === "error";
  const products = result.products ?? [];
  const visibleProducts = filterProducts(products, query, order);

  return (
    <section
      aria-labelledby={headingId}
      className="mt-6 rounded-2xl border border-ink/10 bg-white p-6 shadow-sm sm:p-10"
    >
      <h2 id={headingId} className="text-xl font-semibold text-bronze">
        Sản phẩm
      </h2>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <Input
          label="Tìm theo tên"
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          loading={loading}
          disabled={products.length === 0}
        />
        <Select
          label="Sắp xếp theo tên"
          value={order}
          onChange={(event) => setOrder(event.target.value)}
          loading={loading}
          disabled={products.length === 0}
        >
          <option value="default">Mặc định</option>
          <option value="ascending">A–Z</option>
          <option value="descending">Z–A</option>
        </Select>
      </div>

      {loading && (
        <p role="status" className="mt-3">
          Đang tải sản phẩm…
        </p>
      )}

      {failed && (
        <p role="alert" className="mt-3 text-red-800">
          {result.message}
        </p>
      )}

      {result.status === "success" &&
        (visibleProducts.length > 0 ? (
          <ul className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {visibleProducts.map((product) => (
              <li key={product.id} className="min-w-0">
                <ProductCard
                  product={product}
                  to={`/products/${encodeURIComponent(product.id)}`}
                />
              </li>
            ))}
          </ul>
        ) : (
          <p role="status" className="mt-3">
            {products.length > 0
              ? "Không tìm thấy sản phẩm phù hợp."
              : "Chưa có sản phẩm."}
          </p>
        ))}

      <Button
        className="mt-4"
        onClick={retry}
        loading={loading}
        loadingText="Đang tải…"
        error={failed}
      >
        {failed ? "Thử lại" : "Tải lại"}
      </Button>
    </section>
  );
}
