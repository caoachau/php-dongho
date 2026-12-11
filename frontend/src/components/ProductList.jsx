import { useEffect, useId, useRef, useState } from "react";
import { useLocation, useSearchParams } from "react-router";
import { useProducts } from "../hooks/useProducts.js";
import {
  catalogGenders,
  catalogSorts,
  getCatalogSort,
  validatePriceRange,
} from "../utils/catalogFilters.js";
import { filterProducts } from "../utils/filterProducts.js";
import { getProductPath } from "../utils/productPaths.js";
import PriceRangeFilter from "./PriceRangeFilter.jsx";
import ProductCard from "./ProductCard.jsx";
import ProductGridSkeleton from "./ProductGridSkeleton.jsx";
import ProductPagination from "./ProductPagination.jsx";
import ApiErrorState from "./ui/ApiErrorState.jsx";
import Button from "./ui/Button.jsx";
import EmptyState from "./ui/EmptyState.jsx";
import Icon from "./ui/Icon.jsx";
import Input from "./ui/Input.jsx";
import Select from "./ui/Select.jsx";

const productGrid =
  "mt-5 grid grid-cols-2 gap-3 md:grid-cols-3 sm:gap-5 xl:grid-cols-4";
const searchDebounceMs = 350;
const priceSorts = catalogSorts.filter(({ field }) => field === "price");

function updateFilters(current, changes) {
  const next = new URLSearchParams(current);
  for (const [name, value] of Object.entries(changes)) {
    if (value) next.set(name, value);
    else next.delete(name);
  }
  next.delete("page");
  return next;
}

function CatalogSelect({ label, filter, value, onChange }) {
  const options = filter.result.options ?? [];
  const labelLower = label.toLocaleLowerCase("vi");

  return (
    <div className="min-w-0">
      <Select
        label={label}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        loading={filter.result.status === "loading"}
        disabled={!value && options.length === 0}
      >
        <option value="">Tất cả {labelLower}</option>
        {value && !options.some(({ slug }) => slug === value) && (
          <option value={value}>{value}</option>
        )}
        {options.map(({ slug, name }) => (
          <option key={slug} value={slug}>
            {name}
          </option>
        ))}
      </Select>
      {filter.result.status === "error" && (
        <>
          <p role="alert" className="mt-2 text-sm text-red-800">
            Không tải được {labelLower}. {filter.result.message}
          </p>
          <Button className="mt-2" error onClick={filter.retry}>
            Tải lại {labelLower}
          </Button>
        </>
      )}
    </div>
  );
}

export default function ProductList({
  categoryFilter,
  brandFilter,
  paginated = false,
}) {
  const headingId = useId();
  const filtersId = useId();
  const [filtersOpen, setFiltersOpen] = useState(false);
  const headingRef = useRef(null);
  const { hash, key: locationKey, pathname } = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const pageParam = Number(searchParams.get("page"));
  const page = Number.isSafeInteger(pageParam) && pageParam > 0 ? pageParam : 1;
  const query = searchParams.get("q") ?? "";
  const [searchDraft, setSearchDraft] = useState(null);
  const [composing, setComposing] = useState(false);
  const searchValue =
    searchDraft &&
    (searchDraft.locationKey === locationKey ||
      searchDraft.value.trim() === query.trim())
      ? searchDraft.value
      : query;
  const keyword = searchValue.trim();
  const searchPending = paginated && keyword !== query.trim();
  const categorySlug = categoryFilter
    ? (searchParams.get("category") ?? "")
    : "";
  const brandSlug = brandFilter ? (searchParams.get("brand") ?? "") : "";
  const minPriceQuery = paginated ? (searchParams.get("min_price") ?? "") : "";
  const maxPriceQuery = paginated ? (searchParams.get("max_price") ?? "") : "";
  const genderQuery = paginated ? (searchParams.get("gender") ?? "") : "";
  const gender = catalogGenders.some(({ value }) => value === genderQuery)
    ? genderQuery
    : "";
  const priceRange = validatePriceRange(minPriceQuery, maxPriceQuery);
  const activeFilterCount = [
    categorySlug,
    brandSlug,
    minPriceQuery || maxPriceQuery,
    genderQuery,
  ].filter(Boolean).length;
  const hasFilters = activeFilterCount > 0;
  const categoryId = categoryFilter?.result.options?.find(
    ({ slug }) => slug === categorySlug,
  )?.id;
  const brandId = brandFilter?.result.options?.find(
    ({ slug }) => slug === brandSlug,
  )?.id;
  const loadingFilters =
    (categorySlug && categoryFilter?.result.status === "loading") ||
    (brandSlug && brandFilter?.result.status === "loading");
  const [localOrder, setLocalOrder] = useState("default");
  const shopOrder = getCatalogSort(searchParams.get("sort")).value;
  const order = paginated ? shopOrder : localOrder;
  const sortOptions = paginated
    ? catalogSorts
    : catalogSorts.filter(({ field }) => !field || field === "name");
  const { result, retry, retryMessage } = useProducts(
    paginated
      ? {
          page,
          query,
          order,
          categorySlug,
          categoryId,
          brandSlug,
          brandId,
          minPrice: priceRange.minPrice,
          maxPrice: priceRange.maxPrice,
          gender,
          enabled: !loadingFilters && priceRange.valid,
        }
      : undefined,
  );
  const pagination = result.pagination;
  const correctedPage =
    pagination && page > pagination.lastPage ? pagination.lastPage : undefined;
  const loading =
    priceRange.valid &&
    (result.status === "loading" || correctedPage !== undefined);
  const failed = result.status === "error";
  const products = result.products ?? [];
  const visibleProducts = paginated
    ? products
    : filterProducts(products, { query, order });
  const showResults = result.status === "success" && !loading;
  const emptyTitle = query.trim()
    ? "Không tìm thấy sản phẩm phù hợp."
    : hasFilters
      ? "Chưa có sản phẩm phù hợp với bộ lọc."
      : "Chưa có sản phẩm.";

  useEffect(() => {
    if (hash === "#products") headingRef.current?.focus();
  }, [hash, locationKey]);

  useEffect(() => {
    if (!searchPending || composing) return;

    const timeout = window.setTimeout(() => {
      setSearchParams((current) => updateFilters(current, { q: keyword }), {
        replace: true,
      });
    }, searchDebounceMs);
    return () => window.clearTimeout(timeout);
  }, [composing, keyword, searchPending, setSearchParams]);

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

  function setFilters(changes, replace = false) {
    const filters =
      searchPending && !composing ? { q: keyword, ...changes } : changes;

    setSearchParams((current) => updateFilters(current, filters), { replace });
  }

  function clearFilters() {
    setFilters({
      category: "",
      brand: "",
      min_price: "",
      max_price: "",
      gender: "",
    });
  }

  function retryProducts() {
    if (categoryFilter?.result.status === "error") categoryFilter.retry();
    if (brandFilter?.result.status === "error") brandFilter.retry();
    retry();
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

      {paginated && (
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <button
            type="button"
            aria-expanded={filtersOpen}
            aria-controls={filtersId}
            onClick={() => setFiltersOpen((open) => !open)}
            className="store-secondary px-3"
          >
            <Icon name="filter" className="size-4" />
            Bộ lọc
            {hasFilters && (
              <span
                className="grid size-6 place-items-center rounded-full bg-forest text-xs text-white"
                aria-label={`${activeFilterCount} bộ lọc đang áp dụng`}
              >
                {activeFilterCount}
              </span>
            )}
            <Icon
              name="chevronDown"
              className={`size-4 ${filtersOpen ? "rotate-180" : ""}`}
            />
          </button>
          <div className="relative max-w-full">
            <select
              aria-label="Sắp xếp theo giá"
              value={
                priceSorts.some(({ value }) => value === order) ? order : ""
              }
              onChange={(event) => setFilters({ sort: event.target.value })}
              className="store-secondary max-w-full cursor-pointer appearance-none pr-9 pl-3 text-left"
            >
              <option value="">Sắp xếp theo giá</option>
              {priceSorts.map(({ value, label }) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
            <Icon
              name="chevronDown"
              className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2"
            />
          </div>
        </div>
      )}
      <div
        id={filtersId}
        hidden={paginated && !filtersOpen}
        className={`mt-4 grid gap-3 rounded-xl border border-ink/10 bg-white p-4 sm:grid-cols-2 sm:p-5 ${paginated ? "lg:grid-cols-4" : ""}`}
      >
        <form
          role="search"
          aria-label="Tìm trong danh sách sản phẩm"
          className="min-w-0"
          onSubmit={(event) => {
            event.preventDefault();
            if (searchPending && !composing) setFilters({ q: keyword }, true);
          }}
        >
          <Input
            label="Tìm theo tên hoặc SKU"
            placeholder="Ví dụ: Seiko"
            type="search"
            enterKeyHint="search"
            value={searchValue}
            onChange={(event) => {
              const { value } = event.target;
              if (paginated) setSearchDraft({ locationKey, value });
              else setFilters({ q: value }, true);
            }}
            onCompositionStart={() => setComposing(true)}
            onCompositionEnd={() => setComposing(false)}
            loading={!paginated && loading}
            disabled={!paginated && products.length === 0}
          />
        </form>
        {categoryFilter && (
          <CatalogSelect
            label="Danh mục"
            filter={categoryFilter}
            value={categorySlug}
            onChange={(category) => setFilters({ category })}
          />
        )}
        {brandFilter && (
          <CatalogSelect
            label="Thương hiệu"
            filter={brandFilter}
            value={brandSlug}
            onChange={(brand) => setFilters({ brand })}
          />
        )}
        <Select
          label={paginated ? "Sắp xếp" : "Sắp xếp theo tên"}
          name="sort"
          value={order}
          onChange={(event) => {
            const value = event.target.value;
            if (paginated)
              setFilters({ sort: value === "default" ? "" : value });
            else setLocalOrder(value);
          }}
          loading={!paginated && loading}
          disabled={!paginated && products.length === 0}
        >
          {sortOptions.map(({ value, label }) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </Select>
        {paginated && (
          <>
            <div className="sm:col-span-2 lg:col-span-1">
              <Select
                label="Giới tính"
                name="gender"
                value={gender}
                onChange={(event) => setFilters({ gender: event.target.value })}
              >
                <option value="">Tất cả giới tính</option>
                {catalogGenders.map(({ value, label }) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </Select>
            </div>
            <PriceRangeFilter
              min={minPriceQuery}
              max={maxPriceQuery}
              onApply={(minPrice, maxPrice) =>
                setFilters({ min_price: minPrice, max_price: maxPrice })
              }
            />
          </>
        )}
        {hasFilters && (
          <div className="col-span-full">
            <button type="button" className="store-link" onClick={clearFilters}>
              Xóa bộ lọc
            </button>
          </div>
        )}
      </div>

      {!priceRange.valid && (
        <p role="status" className="mt-3 text-sm text-red-800">
          Chỉnh lại khoảng giá hoặc xóa bộ lọc để xem sản phẩm.
        </p>
      )}

      {loading && !retryMessage && (
        <>
          <p role="status" className={paginated ? "sr-only" : "mt-3"}>
            Đang tải sản phẩm…
          </p>
          {paginated && <ProductGridSkeleton className={productGrid} />}
        </>
      )}

      {(failed || retryMessage) && (
        <ApiErrorState
          title="Không tải được danh sách sản phẩm"
          message={result.message ?? retryMessage}
          onRetry={retryProducts}
          retrying={Boolean(retryMessage)}
        />
      )}

      {showResults &&
        (visibleProducts.length > 0 ? (
          <ul className={productGrid}>
            {visibleProducts.map((product) => (
              <li key={product.id} className="min-w-0">
                <ProductCard product={product} to={getProductPath(product)} />
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState
            className="mt-4"
            title={emptyTitle}
            description={
              query.trim()
                ? "Thử từ khóa khác hoặc bỏ bớt bộ lọc."
                : hasFilters
                  ? "Thay đổi bộ lọc để xem các sản phẩm khác."
                  : undefined
            }
            action={
              query.trim() ? (
                <Button onClick={() => setFilters({ q: "" }, true)}>
                  Xóa tìm kiếm
                </Button>
              ) : (
                hasFilters && (
                  <Button onClick={clearFilters}>Xem tất cả sản phẩm</Button>
                )
              )
            }
          />
        ))}

      {showResults && pagination && !searchPending && (
        <ProductPagination {...pagination} pageLink={pageLink} />
      )}

      {!paginated && !failed && !retryMessage && (
        <Button
          className="mt-4"
          onClick={retry}
          loading={loading}
          loadingText="Đang tải…"
        >
          Tải lại
        </Button>
      )}
    </section>
  );
}
