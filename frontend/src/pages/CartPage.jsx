import { useEffect, useState } from "react";
import { Link } from "react-router";
import { useCart } from "../components/cart/cartContext.js";
import ProductImage from "../components/ProductImage.jsx";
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
  const { changeQuantity, updateStock } = useCart();
  const { id } = item;
  const slug = getProductSlug(item);
  const [stockCheck, setStockCheck] = useState({ increase: false });
  const [stockStatus, setStockStatus] = useState("checking");

  useEffect(() => {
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
  }, [id, slug, stockCheck, updateStock]);

  function refreshStock(increase = false) {
    setStockStatus("checking");
    setStockCheck({ increase });
  }

  return (
    <li className="grid min-w-0 grid-cols-[4.5rem_minmax(0,1fr)] gap-3 p-3 sm:grid-cols-[6rem_minmax(0,1fr)_auto] sm:gap-4 sm:p-5">
      <ProductImage
        key={item.image}
        src={item.image}
        name={item.name}
        className="aspect-square self-start rounded-lg"
      />
      <div className="min-w-0 self-center">
        <label className="mb-1 flex min-h-8 w-fit items-center gap-2 text-sm font-medium text-forest">
          <input
            type="checkbox"
            className="size-4 accent-forest"
            checked={selected}
            disabled={item.stock === 0}
            onChange={onToggle}
            aria-label={`Chọn ${item.name} để mua`}
          />
          Chọn mua
        </label>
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
        <button
          type="button"
          onClick={() => onRemove()}
          aria-label={`Xóa ${item.name} khỏi giỏ`}
          className="min-h-11 rounded-md text-sm text-muted underline underline-offset-4 hover:text-red-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bronze"
        >
          Xóa
        </button>
      </div>
      <div className="col-span-full flex items-center justify-between gap-2 sm:col-span-1 sm:flex-col sm:items-end sm:justify-center">
        <div className="flex items-center overflow-hidden rounded-lg border border-ink/15">
          <button
            type="button"
            aria-label={`Giảm số lượng ${item.name}`}
            onClick={() => {
              if (item.quantity === 1) onRemove(true);
              else changeQuantity(item.id, -1);
            }}
            className={quantityButton}
          >
            <Icon name="minus" className="size-4" />
          </button>
          <span
            className="min-w-6 text-center text-sm font-medium tabular-nums"
            aria-live="polite"
          >
            {item.quantity}
          </span>
          <button
            type="button"
            aria-label={`Tăng số lượng ${item.name}`}
            disabled={stockStatus !== "verified" || item.quantity >= item.stock}
            onClick={() => refreshStock(true)}
            className={quantityButton}
          >
            <Icon name="plus" className="size-4" />
          </button>
        </div>
        <p className="text-sm font-semibold wrap-anywhere text-ink">
          {item.stock > 0 ? formatPrice(item.price * item.quantity) : "—"}
        </p>
      </div>
    </li>
  );
}

export default function CartPage() {
  const { items, removeItem } = useCart();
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
      <h1 className="store-title">Giỏ hàng</h1>
      {!items.length ? (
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
            <ul
              aria-label="Sản phẩm trong giỏ"
              className="divide-y divide-ink/10 rounded-2xl border border-ink/10 bg-white"
            >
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
            aria-labelledby="cart-summary"
            className="rounded-2xl border border-ink/10 bg-white p-5 sm:p-6 lg:sticky lg:top-5"
          >
            <h2 id="cart-summary" className="font-serif text-2xl">
              Tóm tắt giỏ hàng
            </h2>
            <dl className="mt-4 space-y-3">
              <div className="flex flex-wrap justify-between gap-2 text-sm">
                <dt className="text-muted">Số lượng đã chọn</dt>
                <dd>{count}</dd>
              </div>
              <div className="flex flex-wrap justify-between gap-2 border-t border-ink/10 pt-3 font-semibold">
                <dt>Tạm tính</dt>
                <dd className="text-bronze">{formatPrice(subtotal)}</dd>
              </div>
            </dl>
            {selected.length > 0 ? (
              <Link
                to="/checkout"
                state={{ cartIds: selected.map((item) => item.id) }}
                className="store-primary mt-5 w-full"
              >
                Mua hàng ({selected.length})
              </Link>
            ) : (
              <button
                type="button"
                disabled
                className="store-primary mt-5 w-full cursor-not-allowed opacity-60"
              >
                Mua hàng
              </button>
            )}
            <Link to="/shop" className="store-link mt-2 w-full">
              Tiếp tục mua sắm <Icon name="arrow" className="size-4" />
            </Link>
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
        onConfirm={() => {
          removeItem(pendingRemoval.item.id);
          setPendingRemoval(null);
          showToast("Đã xóa sản phẩm khỏi giỏ.");
        }}
      />
    </section>
  );
}
