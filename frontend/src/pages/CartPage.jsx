import { useEffect, useState } from "react";
import { Link } from "react-router";
import { useCart } from "../components/cart/cartContext.js";
import ProductImage from "../components/ProductImage.jsx";
import ApiErrorState from "../components/ui/ApiErrorState.jsx";
import Confirm from "../components/ui/Confirm.jsx";
import EmptyState from "../components/ui/EmptyState.jsx";
import Icon from "../components/ui/Icon.jsx";
import { useToast } from "../components/ui/toastContext.js";
import { getProductForPurchase } from "../services/products.js";
import { getProductPath, getProductSlug } from "../utils/productPaths.js";
import {
  formatPrice,
  getNonNegativeNumber,
  isSaleDisabled,
} from "../utils/productValues.js";

const quantityButton =
  "grid min-h-11 min-w-11 place-items-center text-forest hover:bg-stone focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-bronze disabled:text-ink/30";

function CartLine({ item, selected, onToggle, onRemove }) {
  const { changeQuantity, updateStock, mode, pending } = useCart();
  const member = mode === "member";
  const { id } = item;
  const slug = getProductSlug(item);
  const [stockCheck, setStockCheck] = useState({ increase: false });
  const [guestStockStatus, setStockStatus] = useState("checking");
  const stockStatus = member ? "verified" : guestStockStatus;

  useEffect(() => {
    if (member) return;
    const controller = new AbortController();
    const { signal } = controller;

    async function checkStock() {
      const product = await getProductForPurchase({ id, slug }, { signal });
      if (signal.aborted) return;

      const stock =
        !product || isSaleDisabled(product.status)
          ? 0
          : getNonNegativeNumber(product.stock);
      if (!Number.isSafeInteger(stock)) {
        setStockStatus("error");
        return;
      }
      updateStock(id, stock, stockCheck.increase);
      setStockStatus("verified");
    }

    checkStock().catch(() => {
      if (!signal.aborted) setStockStatus("error");
    });
    return () => controller.abort();
  }, [id, slug, member, stockCheck, updateStock]);

  function refreshStock(increase = false) {
    setStockStatus("checking");
    setStockCheck({ increase });
  }

  return (
    <li className="grid min-w-0 grid-cols-[auto_4rem_minmax(0,1fr)] items-start gap-2 rounded-xl border border-ink/10 bg-white p-3 sm:grid-cols-[auto_5.5rem_minmax(0,1fr)_auto] sm:gap-4 sm:p-4">
      <label className="grid size-11 cursor-pointer place-items-center rounded-lg focus-within:ring-2 focus-within:ring-bronze">
        <input
          type="checkbox"
          className="size-4 accent-forest"
          checked={selected}
          disabled={item.stock === 0}
          onChange={onToggle}
          aria-label={`Chọn ${item.name} để mua`}
        />
      </label>
      <ProductImage
        key={item.image}
        src={item.image}
        name={item.name}
        className="aspect-square self-start rounded-lg"
      />
      <div className="min-w-0 self-center">
        <Link
          to={getProductPath(item)}
          className="font-semibold wrap-anywhere hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bronze"
        >
          {item.name}
        </Link>
        <p className="mt-1 text-sm text-bronze">{formatPrice(item.price)}</p>
        <p role="status" className="mt-1 text-sm text-muted">
          {stockStatus === "checking"
            ? "Đang kiểm tra tồn kho…"
            : stockStatus === "error"
              ? "Chưa xác nhận được tồn kho."
              : item.stock === 0
                ? "Sản phẩm hiện không thể mua."
                : `Còn ${item.stock} sản phẩm.`}
        </p>
        {stockStatus === "error" && (
          <button
            type="button"
            className="store-link min-h-11 text-sm"
            onClick={() => refreshStock()}
          >
            Thử lại
          </button>
        )}
      </div>
      <div className="col-span-full flex min-w-0 flex-wrap items-center justify-between gap-x-3 border-t border-ink/10 pt-2 sm:col-span-1 sm:flex-col sm:items-end sm:border-0 sm:pt-0">
        <div className="flex max-w-full items-center overflow-hidden rounded-lg border border-ink/15">
          <button
            type="button"
            aria-label={`Giảm số lượng ${item.name}`}
            disabled={pending}
            onClick={() => {
              if (item.quantity === 1) onRemove(true);
              else changeQuantity(item.id, -1);
            }}
            className={quantityButton}
          >
            <Icon name="minus" className="size-4" />
          </button>
          <span
            className="min-w-8 break-all px-1 text-center text-sm font-medium tabular-nums"
            aria-live="polite"
          >
            {item.quantity}
          </span>
          <button
            type="button"
            aria-label={`Tăng số lượng ${item.name}`}
            disabled={
              pending ||
              stockStatus !== "verified" ||
              item.quantity >= item.stock
            }
            onClick={() =>
              member ? changeQuantity(item.id, 1) : refreshStock(true)
            }
            className={quantityButton}
          >
            <Icon name="plus" className="size-4" />
          </button>
        </div>
        <div className="ml-auto flex min-w-0 flex-wrap items-center justify-end gap-x-2">
          <p className="text-sm font-semibold wrap-anywhere text-ink">
            {item.stock > 0 ? formatPrice(item.price * item.quantity) : "—"}
          </p>
          <button
            type="button"
            onClick={() => onRemove()}
            disabled={pending}
            aria-label={`Xóa ${item.name} khỏi giỏ`}
            className="min-h-11 min-w-11 rounded-md text-sm text-muted underline underline-offset-4 hover:text-red-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bronze"
          >
            Xóa
          </button>
        </div>
      </div>
    </li>
  );
}

export default function CartPage() {
  const { items, removeItem, status, pending, retry, scope, mergeNotice } =
    useCart();
  const showToast = useToast();
  const [pendingRemoval, setPendingRemoval] = useState(null);
  const [excluded, setExcluded] = useState([]);
  const available = items.filter((item) => item.stock > 0);
  const selected = available.filter((item) => !excluded.includes(item.id));
  const count = selected.reduce((total, item) => total + item.quantity, 0);
  const subtotal = selected.reduce(
    (total, item) => total + item.quantity * item.price,
    0,
  );

  return (
    <section>
      <div className="flex flex-wrap items-center justify-between gap-x-4">
        <h1 className="store-title">Giỏ hàng</h1>
        {items.length > 0 && (
          <Link to="/shop" className="store-link">
            Tiếp tục mua sắm <Icon name="arrow" className="size-4" />
          </Link>
        )}
      </div>
      {status === "ready" && mergeNotice?.error && !pending && (
        <ApiErrorState
          title="Chưa gộp được giỏ khách"
          message={`${mergeNotice.error} Các món trong giỏ khách vẫn được lưu trên thiết bị.`}
          onRetry={retry}
        />
      )}
      {mergeNotice?.adjustments && (
        <div
          role="status"
          className="mt-5 rounded-xl border border-bronze/25 bg-white p-4"
        >
          <p className="font-semibold">Đã gộp giỏ khách vào giỏ tài khoản.</p>
          {mergeNotice.adjustments.length > 0 && (
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-ink wrap-anywhere">
              {mergeNotice.adjustments.map(({ id, name, requested, final }) => (
                <li key={id}>
                  {name}: yêu cầu {requested},{" "}
                  {final > 0
                    ? `đã chỉnh còn ${final} do tồn kho`
                    : "đã bỏ vì không còn bán được"}
                  .
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
      {status === "loading" ? (
        <p role="status" className="mt-6 text-muted">
          Đang tải giỏ hàng…
        </p>
      ) : status === "error" ? (
        <ApiErrorState
          title="Không tải được giỏ hàng"
          message="Hãy tải lại giỏ để kiểm tra dữ liệu mới nhất."
          onRetry={retry}
        />
      ) : !items.length ? (
        <EmptyState
          className="mt-6"
          title="Giỏ hàng trống"
          description="Thêm một chiếc đồng hồ từ cửa hàng để xem lại tại đây."
          action={
            <Link to="/shop" className="store-primary">
              Khám phá cửa hàng <Icon name="arrow" className="size-4" />
            </Link>
          }
        />
      ) : (
        <div className="mt-6 grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(18rem,21rem)]">
          <div className="min-w-0">
            <label className="mb-3 flex min-h-11 items-center gap-2 rounded-xl border border-ink/10 bg-white px-4 text-sm font-medium">
              <input
                type="checkbox"
                className="size-4 accent-forest"
                checked={
                  available.length > 0 && selected.length === available.length
                }
                disabled={!available.length}
                onChange={(event) =>
                  setExcluded(
                    event.target.checked
                      ? []
                      : available.map((item) => item.id),
                  )
                }
              />
              Chọn tất cả sản phẩm có thể mua
            </label>
            <ul aria-label="Sản phẩm trong giỏ" className="space-y-3">
              {items.map((item) => (
                <CartLine
                  key={item.id}
                  item={item}
                  selected={item.stock > 0 && !excluded.includes(item.id)}
                  onToggle={() =>
                    setExcluded((current) =>
                      current.includes(item.id)
                        ? current.filter((id) => id !== item.id)
                        : [...current, item.id],
                    )
                  }
                  onRemove={(fromQuantity) =>
                    setPendingRemoval({ item, fromQuantity })
                  }
                />
              ))}
            </ul>
          </div>
          <aside
            id="cart-summary-panel"
            aria-labelledby="cart-summary"
            className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 border-t border-ink/10 bg-white px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] shadow-lg sm:px-8 lg:sticky lg:top-5 lg:bottom-auto lg:block lg:rounded-2xl lg:border lg:p-6 lg:shadow-none"
          >
            <h2
              id="cart-summary"
              className="sr-only font-serif text-2xl lg:not-sr-only"
            >
              Tóm tắt giỏ hàng
            </h2>
            <dl className="min-w-0 lg:mt-4 lg:space-y-3" aria-live="polite">
              <div className="hidden flex-wrap justify-between gap-2 text-sm lg:flex">
                <dt className="text-muted">Số lượng đã chọn</dt>
                <dd>{count}</dd>
              </div>
              <div className="flex flex-col justify-between font-semibold lg:flex-row lg:flex-wrap lg:gap-2 lg:border-t lg:border-ink/10 lg:pt-3">
                <dt className="text-xs text-muted lg:text-base lg:text-ink">
                  Tạm tính
                </dt>
                <dd className="wrap-anywhere text-bronze">
                  {formatPrice(subtotal)}
                </dd>
              </div>
            </dl>
            {selected.length > 0 && !pending ? (
              <Link
                to="/checkout"
                state={{
                  cartIds: selected.map((item) => item.id),
                  cartScope: scope,
                }}
                className="store-primary px-3 lg:mt-5 lg:w-full"
              >
                Mua hàng ({selected.length})
              </Link>
            ) : (
              <button
                type="button"
                disabled
                className="store-primary cursor-not-allowed px-3 opacity-60 lg:mt-5 lg:w-full"
              >
                Mua hàng
              </button>
            )}
          </aside>
        </div>
      )}
      <Confirm
        open={pendingRemoval !== null}
        title="Xóa sản phẩm khỏi giỏ?"
        description={
          pendingRemoval?.fromQuantity === true
            ? "Giảm số lượng về 0 sẽ xóa sản phẩm khỏi giỏ hàng. Bạn có chắc chắn muốn xóa?"
            : pendingRemoval?.item.name
        }
        confirmLabel="Xóa sản phẩm"
        destructive
        onCancel={() => setPendingRemoval(null)}
        pending={pending}
        onConfirm={async () => {
          const removed = await removeItem(pendingRemoval.item.id);
          setPendingRemoval(null);
          if (removed) showToast("Đã xóa sản phẩm khỏi giỏ.");
        }}
      />
    </section>
  );
}
