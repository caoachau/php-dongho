import { Link } from "react-router";
import { useProducts } from "../hooks/useProducts.js";
import { getProductPath } from "../utils/productPaths.js";
import { isSaleDisabled } from "../utils/productValues.js";
import ProductCard from "./ProductCard.jsx";
import ProductGridSkeleton from "./ProductGridSkeleton.jsx";
import Button from "./ui/Button.jsx";
import EmptyState from "./ui/EmptyState.jsx";
import Icon from "./ui/Icon.jsx";

const featuredLimit = 6;
const productGrid = "mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5";

export default function FeaturedProducts() {
  const { result, retry } = useProducts();
  const products = (result.products ?? [])
    .filter((product) => !isSaleDisabled(product.status))
    .slice(0, featuredLimit);

  return (
    <section
      id="products"
      aria-labelledby="featured-products-title"
      className="mt-10 sm:mt-14"
    >
      <div className="flex flex-wrap items-center justify-between gap-x-4">
        <h2 id="featured-products-title" className="section-title">
          Sản phẩm nổi bật
        </h2>
        <Link to="/shop" className="store-link">
          Xem tất cả
          <Icon name="arrow" className="size-4" />
        </Link>
      </div>

      {result.status === "loading" && (
        <>
          <p className="sr-only" role="status">
            Đang tải sản phẩm nổi bật…
          </p>
          <ProductGridSkeleton count={featuredLimit} className={productGrid} />
        </>
      )}

      {result.status === "error" && (
        <div className="mt-4 rounded-2xl border border-ink/10 bg-white p-4">
          <p role="alert" className="text-red-800">
            {result.message}
          </p>
          <Button className="mt-3" error onClick={retry}>
            Tải lại sản phẩm
          </Button>
        </div>
      )}

      {result.status === "success" &&
        (products.length ? (
          <ul className={productGrid}>
            {products.map((product) => (
              <li className="min-w-0" key={product.id}>
                <ProductCard product={product} to={getProductPath(product)} />
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState className="mt-4" title="Chưa có sản phẩm nổi bật." />
        ))}
    </section>
  );
}
