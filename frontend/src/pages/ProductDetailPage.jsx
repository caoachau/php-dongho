import { Link, useParams } from "react-router";
import { useCart } from "../components/cart/cartContext.js";
import ProductImage from "../components/ProductImage.jsx";
import Badge from "../components/ui/Badge.jsx";
import Button from "../components/ui/Button.jsx";
import EmptyState from "../components/ui/EmptyState.jsx";
import Icon from "../components/ui/Icon.jsx";
import { useToast } from "../components/ui/toastContext.js";
import { useProducts } from "../hooks/useProducts.js";
import { getProductImageUrl } from "../utils/getProductImageUrl.js";
import { formatPrice, getNonNegativeNumber } from "../utils/productValues.js";

const movements = {
  automatic: "Cơ tự động",
  quartz: "Quartz",
  digital: "Điện tử",
  mechanical: "Cơ lên dây",
};

function ProductDetails({ product }) {
  const { items, addItem } = useCart();
  const showToast = useToast();
  const image = getProductImageUrl(product);
  const stock = getNonNegativeNumber(product.stock);
  const price = getNonNegativeNumber(product.price);
  const inCart =
    items.find(({ id }) => id === String(product.id))?.quantity ?? 0;
  const available =
    Number.isSafeInteger(stock) && stock > 0 && product.status !== "inactive";
  const canAdd = available && price !== null && inCart < stock;
  const outOfStock = stock === 0 || product.status === "inactive";
  const caseSize = getNonNegativeNumber(product.case_size);
  const waterResistance = getNonNegativeNumber(product.water_resistance);
  const brand =
    typeof product.brand === "string" ? product.brand : product.brand?.name;
  const specifications = [
    ["Thương hiệu", brand],
    ["Bộ máy", movements[product.movement]],
    ["Dây đeo", product.strap_material],
    ["Đường kính mặt", caseSize === null ? null : `${caseSize} mm`],
    ["Chống nước", waterResistance === null ? null : `${waterResistance} m`],
  ].filter(([, value]) => typeof value === "string" && value.trim());

  return (
    <article className="grid gap-6 md:grid-cols-2 md:gap-9 lg:gap-14">
      <ProductImage
        key={image}
        src={image}
        name={product.name}
        priority
        className="aspect-square rounded-2xl border border-ink/10"
      />
      <div className="min-w-0 py-1 md:py-3">
        {brand && (
          <p className="mb-2 text-sm font-semibold text-bronze">{brand}</p>
        )}
        <h1 className="store-title wrap-anywhere">{product.name}</h1>
        <p className="mt-4 text-2xl font-semibold text-bronze">
          {formatPrice(price)}
        </p>
        {stock !== null && (
          <div className="mt-3">
            <Badge tone={outOfStock ? "danger" : "success"}>
              {outOfStock ? "Hết hàng" : "Còn hàng"}
            </Badge>
          </div>
        )}
        <div className="mt-6 flex flex-wrap gap-3 border-y border-ink/10 py-5">
          <Button
            disabled={!canAdd}
            onClick={() => {
              addItem(product);
              showToast("Đã thêm đồng hồ vào giỏ.");
            }}
            className="flex min-h-12 items-center justify-center gap-2"
          >
            <Icon name="bag" className="size-4" />
            {outOfStock
              ? "Hết hàng"
              : available && inCart >= stock
                ? "Đã đạt số lượng có sẵn"
                : canAdd
                  ? "Thêm vào giỏ"
                  : "Chưa thể thêm vào giỏ"}
          </Button>
          {inCart > 0 && (
            <Link to="/cart" className="store-secondary">
              Xem giỏ hàng
            </Link>
          )}
        </div>
        {typeof product.description === "string" &&
          product.description.trim() && (
            <p className="mt-5 leading-relaxed whitespace-pre-line text-muted">
              {product.description}
            </p>
          )}
        {specifications.length > 0 && (
          <section className="mt-6" aria-labelledby="product-specifications">
            <h2 id="product-specifications" className="font-serif text-2xl">
              Thông số đồng hồ
            </h2>
            <dl className="mt-2 divide-y divide-ink/10">
              {specifications.map(([label, value]) => (
                <div
                  key={label}
                  className="flex flex-wrap justify-between gap-2 py-2.5 text-sm"
                >
                  <dt className="text-muted">{label}</dt>
                  <dd className="font-medium wrap-anywhere">{value}</dd>
                </div>
              ))}
            </dl>
          </section>
        )}
      </div>
    </article>
  );
}

export default function ProductDetailPage() {
  const { productId } = useParams();
  const { result, retry } = useProducts({ productId });

  return (
    <>
      <Link to="/shop" className="store-link mb-4">
        <Icon name="back" className="size-4" />
        Cửa hàng
      </Link>
      {result.status === "loading" && (
        <div className="grid gap-6 md:grid-cols-2 md:gap-9">
          <p role="status" className="sr-only">
            Đang tải sản phẩm…
          </p>
          <div
            aria-hidden="true"
            className="aspect-square rounded-2xl bg-stone motion-safe:animate-pulse"
          />
          <div
            aria-hidden="true"
            className="space-y-4 py-3 motion-safe:animate-pulse"
          >
            <div className="h-9 w-4/5 rounded-lg bg-stone" />
            <div className="h-7 w-2/5 rounded-lg bg-stone" />
            <div className="mt-8 h-12 w-3/5 rounded-lg bg-stone" />
          </div>
        </div>
      )}
      {result.status === "error" && (
        <div className="rounded-2xl border border-ink/10 bg-white p-6">
          <p role="alert" className="text-red-800">
            {result.message}
          </p>
          <Button className="mt-4" onClick={retry} error>
            Thử lại
          </Button>
        </div>
      )}
      {result.status === "success" &&
        (result.product ? (
          <ProductDetails product={result.product} />
        ) : (
          <EmptyState
            title="Không tìm thấy sản phẩm."
            action={
              <Link to="/shop" className="store-primary">
                Xem cửa hàng
              </Link>
            }
          />
        ))}
    </>
  );
}
