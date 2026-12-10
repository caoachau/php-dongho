import { useEffect, useId, useRef, useState } from "react";
import { useLocation, useSearchParams } from "react-router";
import { useProducts } from "../hooks/useProducts.js";
import { filterProducts } from "../utils/filterProducts.js";
import ProductCard from "./ProductCard.jsx";
import ProductGridSkeleton from "./ProductGridSkeleton.jsx";
import ProductPagination from "./ProductPagination.jsx";
import Button from "./ui/Button.jsx";
import EmptyState from "./ui/EmptyState.jsx";
import Input from "./ui/Input.jsx";
import Select from "./ui/Select.jsx";

const productGrid =
  "mt-5 grid grid-cols-2 gap-3 md:grid-cols-3 sm:gap-5 xl:grid-cols-4";

export default function ProductList({ categoryFilter, paginated = false }) {
  const headingId = useId();
  const headingRef = useRef(null);
  const { hash, key: locationKey, pathname } = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const pageParam = Number(searchParams.get("page"));
  const page = Number.isSafeInteger(pageParam) && pageParam > 0 ? pageParam : 1;
  const query = searchParams.get("q") ?? "";
  const categorySlug = categoryFilter
    ? (searchParams.get("category") ?? "")
    : "";
  const categoryResult = categoryFilter?.result;
  const categories = categoryResult?.categories ?? [];
  const selectedCategory = categories.find(({ slug }) => slug === categorySlug);
  const loadingCategory = Boolean(
    categorySlug && categoryResult?.status === "loading",
  );
  const [localOrder, setLocalOrder] = useState("default");
  const sort = searchParams.get("sort");
  const shopOrder =
    sort === "ascending" || sort === "descending" ? sort : "default";
  const order = paginated ? shopOrder : localOrder;
  const { result, retry } = useProducts(
    paginated
      ? { page, query, order, categorySlug, categoryId: selectedCategory?.id }
      : undefined,
  );
  const pagination = result.pagination;
  const correctedPage =
    pagination && page > pagination.lastPage ? pagination.lastPage : undefined;
  const loading =
    result.status === "loading" ||
    loadingCategory ||
    correctedPage !== undefined;
  const failed = result.status === "error";
  const products = result.products ?? [];
  const visibleProducts = paginated
    ? products
    : filterProducts(products, { query, order });
  const categoryFailed = categoryResult?.status === "error";
  const showResults =
    result.status === "success" &&
    !loading &&
    !(categorySlug && categoryFailed && visibleProducts.length === 0);
  const emptyTitle = query.trim()
    ? "Không tìm thấy sản phẩm phù hợp."
    : categorySlug
      ? "Chưa có sản phẩm trong danh mục này."
      : "Chưa có sản phẩm.";

  useEffect(() => {
    if (hash === "#products") headingRef.current?.focus();
  }, [hash, locationKey]);

  useEffect(() => {
    if (correctedPage === undefined) return;

    setSearchParams(
      (current) => {
        const next = new URLSearchParams(current);
        if (correctedPage === 1) next.delete("page");
        else next.set("page", String(correctedPage));
        return next;
      },
      { replace: true },
    );
  }, [correctedPage, setSearchParams]);

  function setFilter(name, value) {
    setSearchParams(
      (current) => {
        const next = new URLSearchParams(current);
        if (value) next.set(name, value);
        else next.delete(name);
        next.delete("page");
        return next;
      },
      { replace: name === "q" },
    );
  }

  function pageLink(targetPage) {
    const next = new URLSearchParams(searchParams);
    if (targetPage === 1) next.delete("page");
    else next.set("page", String(targetPage));
    return { pathname, search: next.toString(), hash: "#products" };
  }

  return (
    <section id="products" aria-labelledby={headingId} className="mt-7">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2
          ref={headingRef}
          id={headingId}
          tabIndex={-1}
          className="rounded-sm font-serif text-2xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-bronze"
        >
          Sản phẩm
        </h2>
        {showResults && (pagination?.total != null || !paginated) && (
          <p className="text-sm text-muted">
            {pagination?.total ?? visibleProducts.length} sản phẩm
          </p>
        )}
      </div>

      <div
        className={`mt-4 grid gap-3 rounded-xl border border-ink/10 bg-white p-4 sm:grid-cols-2 sm:p-5 ${categoryFilter ? "md:grid-cols-3" : ""}`}
      >
        <Input
          label="Tìm theo tên"
          type="search"
          value={query}
          onChange={(event) => setFilter("q", event.target.value)}
          loading={!paginated && loading}
          disabled={!paginated && products.length === 0}
        />
        {categoryFilter && (
          <Select
            label="Danh mục"
            value={categorySlug}
            onChange={(event) => setFilter("category", event.target.value)}
            loading={categoryResult.status === "loading"}
            disabled={!categorySlug && categories.length === 0}
          >
            <option value="">Tất cả danh mục</option>
            {categorySlug && !selectedCategory && (
              <option value={categorySlug}>{categorySlug}</option>
            )}
            {categories.map(({ slug, name }) => (
              <option key={slug} value={slug}>
                {name}
              </option>
            ))}
          </Select>
        )}
        <Select
          label="Sắp xếp theo tên"
          value={order}
          onChange={(event) => {
            const value = event.target.value;
            if (paginated) setFilter("sort", value === "default" ? "" : value);
            else setLocalOrder(value);
          }}
          loading={!paginated && loading}
          disabled={!paginated && products.length === 0}
        >
          <option value="default">Mặc định</option>
          <option value="ascending">A–Z</option>
          <option value="descending">Z–A</option>
        </Select>
      </div>

      {loading && (
        <>
          <p role="status" className={paginated ? "sr-only" : "mt-3"}>
            Đang tải sản phẩm…
          </p>
          {paginated && <ProductGridSkeleton className={productGrid} />}
        </>
      )}

      {failed && (
        <p role="alert" className="mt-3 text-red-800">
          {result.message}
        </p>
      )}

      {categoryFailed && (
        <div className="mt-3">
          <p role="alert" className="text-red-800">
            Không tải được danh mục. {categoryResult.message}
          </p>
          <Button className="mt-2" error onClick={categoryFilter.retry}>
            Tải lại danh mục
          </Button>
        </div>
      )}

      {showResults &&
        (visibleProducts.length > 0 ? (
          <ul className={productGrid}>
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
          <EmptyState
            className="mt-4"
            title={emptyTitle}
            action={
              query.trim() ? (
                <Button onClick={() => setFilter("q", "")}>Xóa tìm kiếm</Button>
              ) : (
                categorySlug && (
                  <Button onClick={() => setFilter("category", "")}>
                    Xem tất cả danh mục
                  </Button>
                )
              )
            }
          />
        ))}

      {showResults && pagination && (
        <ProductPagination {...pagination} pageLink={pageLink} />
      )}

      {(!paginated || failed) && (
        <Button
          className="mt-4"
          onClick={retry}
          loading={loading}
          loadingText="Đang tải…"
          error={failed}
        >
          {failed ? "Thử lại" : "Tải lại"}
        </Button>
      )}
    </section>
  );
}
