import { useId, useState } from "react";
import { Link, Navigate, useNavigate, useParams } from "react-router";
import { useCart } from "../components/cart/cartContext.js";
import PageIntro from "../components/PageIntro.jsx";
import ProductGallery from "../components/ProductGallery.jsx";
import ApiErrorState from "../components/ui/ApiErrorState.jsx";
import Badge from "../components/ui/Badge.jsx";
import Button from "../components/ui/Button.jsx";
import Icon from "../components/ui/Icon.jsx";
import { useToast } from "../components/ui/toastContext.js";
import { useProducts } from "../hooks/useProducts.js";
import { getProductPath, getProductSlug } from "../utils/productPaths.js";
import {
  formatPrice,
  getNonNegativeNumber,
  isSaleDisabled,
} from "../utils/productValues.js";

const movements = new Map([
  ["automatic", "Cơ tự động"],
  ["quartz", "Quartz"],
  ["digital", "Điện tử"],
  ["mechanical", "Cơ lên dây"],
]);

const specificationNumber = new Intl.NumberFormat("vi-VN");

function formatMeasurement(value, unit) {
  const number = getNonNegativeNumber(value);
  return number > 0 ? `${specificationNumber.format(number)} ${unit}` : null;
}

function ProductDetails({ product }) {
  const {
    items,
    addItem,
    status: cartStatus,
    pending: cartPending,
    retry: retryCart,
  } = useCart();
  const navigate = useNavigate();
  const showToast = useToast();
  const quantityId = useId();
  const [quantityInput, setQuantityInput] = useState("1");
  const stockValue = getNonNegativeNumber(product.stock);
  const stock = Number.isSafeInteger(stockValue) ? stockValue : null;
  const price = getNonNegativeNumber(product.price);
  const inCart =
    items.find(({ id }) => id === String(product.id))?.quantity ?? 0;
  const saleDisabled = isSaleDisabled(product.status);
  const stockMessage = saleDisabled
    ? "Ngừng bán"
    : stock === 0
      ? "Hết hàng"
      : stock === null
        ? "Chưa có thông tin tồn kho"
        : null;
  const remaining = saleDisabled ? 0 : Math.max(0, (stock ?? 0) - inCart);
  const canChooseQuantity = !stockMessage && price !== null;
  const quantity = /^\d+$/.test(quantityInput) ? Number(quantityInput) : NaN;
  const quantityIsValid =
    Number.isSafeInteger(quantity) && quantity >= 1 && quantity <= stock;
  const canBuy = canChooseQuantity && quantityIsValid;
  const canAdd =
    canBuy && quantity <= remaining && cartStatus === "ready" && !cartPending;
  const brand =
    typeof product.brand === "string" ? product.brand : product.brand?.name;
  const movement =
    typeof product.movement === "string" ? product.movement.trim() : "";
  const specifications = [
    ["Thương hiệu", brand],
    ["Mã SKU", product.sku],
    ["Bộ máy", movements.get(movement.toLowerCase()) ?? movement],
    ["Chất liệu vỏ", product.case_material],
    ["Chất liệu mặt kính", product.glass_material],
    ["Chất liệu dây", product.strap_material],
    ["Đường kính vỏ", formatMeasurement(product.case_size, "mm")],
    ["Kháng nước", formatMeasurement(product.water_resistance, "m")],
  ]
    .map(([label, value]) => [
      label,
      typeof value === "string" ? value.trim() : "",
    ])
    .filter(([, value]) => value);

  return (
    <article className="grid gap-6 md:grid-cols-2 md:gap-9 lg:gap-14">
      <ProductGallery key={product.id} product={product} />
      <div className="min-w-0 py-1 md:py-3">
        {brand && (
          <p className="mb-2 text-sm font-semibold text-bronze">{brand}</p>
        )}
        <h1 className="store-title wrap-anywhere">{product.name}</h1>
        <p className="mt-4 text-2xl font-semibold text-bronze">
          {formatPrice(price)}
        </p>
        <div className="mt-3">
          <Badge tone={stockMessage ? "danger" : "success"}>
            {stockMessage ?? `Còn ${stock} sản phẩm`}
          </Badge>
        </div>
        <form
          className="mt-6 border-y border-ink/10 py-5"
          onSubmit={async (event) => {
            event.preventDefault();
            if (!canAdd) return;
            if (!(await addItem(product, quantity))) {
              showToast(
                "Chưa xác nhận được giỏ hàng. Hãy mở giỏ để kiểm tra.",
                { tone: "error" },
              );
              return;
            }
            setQuantityInput("1");
            showToast(`Đã thêm ${quantity} đồng hồ vào giỏ.`);
          }}
        >
          {canChooseQuantity && (
            <div className="mb-4">
              <label htmlFor={quantityId} className="block text-sm font-medium">
                Số lượng
              </label>
              <div className="mt-2 flex w-fit items-center rounded-lg border border-ink/15 bg-white">
                <button
                  type="button"
                  aria-label="Giảm số lượng"
                  disabled={!quantityIsValid || quantity <= 1}
                  onClick={() => setQuantityInput(String(quantity - 1))}
                  className="grid size-11 place-items-center rounded-l-lg hover:bg-stone disabled:opacity-40"
                >
                  <Icon name="minus" className="size-4" />
                </button>
                <input
                  id={quantityId}
                  inputMode="numeric"
                  value={quantityInput}
                  onChange={(event) => setQuantityInput(event.target.value)}
                  aria-describedby={`${quantityId}-limit`}
                  aria-invalid={!quantityIsValid}
                  className="min-h-11 w-16 border-x border-ink/15 px-1 text-center tabular-nums focus-visible:outline-2 focus-visible:outline-bronze aria-invalid:border-red-800"
                />
                <button
                  type="button"
                  aria-label="Tăng số lượng"
                  disabled={!quantityIsValid || quantity >= stock}
                  onClick={() => setQuantityInput(String(quantity + 1))}
                  className="grid size-11 place-items-center rounded-r-lg hover:bg-stone disabled:opacity-40"
                >
                  <Icon name="plus" className="size-4" />
                </button>
              </div>
              <p
                id={`${quantityId}-limit`}
                aria-live="polite"
                className={`mt-2 text-sm ${quantityIsValid ? "text-muted" : "text-red-800"}`}
              >
                {!quantityIsValid
                  ? `Nhập số nguyên từ 1 đến ${stock}.`
                  : quantity > remaining
                    ? `Giỏ có ${inCart} sản phẩm. Bạn có thể dùng Mua ngay cho số lượng đang chọn.`
                    : `Có thể thêm tối đa ${remaining} sản phẩm vào giỏ.`}
              </p>
            </div>
          )}
          <div
            id="product-purchase-actions"
            className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-2 gap-2 border-t border-ink/10 bg-white px-4 pt-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))] shadow-lg md:static md:border-0 md:bg-transparent md:p-0 md:shadow-none"
          >
            <button
              type="submit"
              disabled={!canAdd}
              className="store-secondary min-w-0 px-2 text-xs disabled:cursor-not-allowed disabled:opacity-60 sm:text-sm"
            >
              <Icon name="bag" className="size-4 shrink-0" />
              Thêm vào giỏ
            </button>
            <Button
              disabled={!canBuy}
              className="min-w-0 px-2 text-sm"
              onClick={() => {
                if (!canBuy) return;
                const slug = getProductSlug(product);
                const query = new URLSearchParams(
                  slug ? { product: slug } : { product_id: String(product.id) },
                );
                query.set("quantity", String(quantity));
                navigate(`/checkout?${query}`, {
                  state: {
                    purchasePreview: {
                      slug,
                      id: String(product.id),
                      price,
                      stock,
                    },
                  },
                });
              }}
            >
              Mua ngay
            </Button>
          </div>
          {cartStatus === "error" && (
            <div
              className="mt-3 flex flex-wrap items-center gap-x-3"
              role="alert"
            >
              <p className="text-sm text-red-800">Chưa tải được giỏ hàng.</p>
              <button type="button" onClick={retryCart} className="store-link">
                Tải lại giỏ
              </button>
            </div>
          )}
          {inCart > 0 && (
            <Link to="/cart" className="store-link md:mt-2">
              Xem giỏ hàng
            </Link>
          )}
        </form>
        {typeof product.description === "string" &&
          product.description.trim() && (
            <p className="mt-5 leading-relaxed whitespace-pre-line text-muted">
              {product.description}
            </p>
          )}
        {specifications.length > 0 && (
          <section className="mt-6" aria-labelledby="product-specifications">
            <h2 id="product-specifications" className="store-panel-title">
              Thông số đồng hồ
            </h2>
            <dl className="mt-2 divide-y divide-ink/10">
              {specifications.map(([label, value]) => (
                <div
                  key={label}
                  className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-3 py-2.5 text-sm"
                >
                  <dt className="wrap-anywhere text-muted">{label}</dt>
                  <dd className="text-right font-medium wrap-anywhere">
                    {value}
                  </dd>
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
  const { slug, productId } = useParams();
  const { result, retry, retryMessage } = useProducts({ slug, productId });
  const product = result.product;

  if (result.status === "success" && !product) {
    return (
      <PageIntro
        title="404 · Không tìm thấy sản phẩm"
        description="Đường dẫn sản phẩm này không còn khả dụng."
      >
        <Link to="/shop" className="store-primary mt-6">
          Xem cửa hàng
        </Link>
      </PageIntro>
    );
  }

  if (productId !== undefined && getProductSlug(product)) {
    return <Navigate to={getProductPath(product)} replace />;
  }

  return (
    <>
      <Link to="/shop" className="store-link mb-4">
        <Icon name="back" className="size-4" />
        Cửa hàng
      </Link>
      {result.status === "loading" && !retryMessage && (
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
      {(result.status === "error" || retryMessage) && (
        <ApiErrorState
          heading="h1"
          title="Không tải được thông tin sản phẩm"
          message={result.message ?? retryMessage}
          onRetry={retry}
          retrying={Boolean(retryMessage)}
        />
      )}
      {product && <ProductDetails key={product.id} product={product} />}
    </>
  );
}
