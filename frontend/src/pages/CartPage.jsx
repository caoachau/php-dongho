import { useState } from "react";
import { Link } from "react-router";
import { useCart } from "../components/cart/cartContext.js";
import ProductImage from "../components/ProductImage.jsx";
import Confirm from "../components/ui/Confirm.jsx";
import EmptyState from "../components/ui/EmptyState.jsx";
import Icon from "../components/ui/Icon.jsx";
import { useToast } from "../components/ui/toastContext.js";
import { formatPrice } from "../utils/productValues.js";

const quantityButton =
  "grid min-h-11 min-w-11 place-items-center text-forest hover:bg-stone focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-bronze disabled:text-ink/30";

function CartLine({ item, onQuantity, onRemove }) {
  return (
    <li className="grid min-w-0 grid-cols-[4.5rem_minmax(0,1fr)] gap-3 p-3 sm:grid-cols-[6rem_minmax(0,1fr)_auto] sm:gap-4 sm:p-5">
      <ProductImage
        key={item.image}
        src={item.image}
        name={item.name}
        className="aspect-square self-start rounded-lg"
      />
      <div className="min-w-0 self-center">
        <Link
          to={`/products/${encodeURIComponent(item.id)}`}
          className="font-semibold wrap-anywhere hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bronze"
        >
          {item.name}
        </Link>
        <p className="mt-1 text-sm text-bronze">{formatPrice(item.price)}</p>
        <button
          type="button"
          onClick={onRemove}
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
            disabled={item.quantity <= 1}
            onClick={() => onQuantity(-1)}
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
            disabled={item.quantity >= item.stock}
            onClick={() => onQuantity(1)}
            className={quantityButton}
          >
            <Icon name="plus" className="size-4" />
          </button>
        </div>
        <p className="text-sm font-semibold wrap-anywhere text-ink">
          {formatPrice(item.price * item.quantity)}
        </p>
      </div>
    </li>
  );
}

export default function CartPage() {
  const { items, changeQuantity, removeItem, count, subtotal } = useCart();
  const showToast = useToast();
  const [pendingRemoval, setPendingRemoval] = useState(null);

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
          <ul
            aria-label="Sản phẩm trong giỏ"
            className="divide-y divide-ink/10 rounded-2xl border border-ink/10 bg-white"
          >
            {items.map((item) => (
              <CartLine
                key={item.id}
                item={item}
                onQuantity={(delta) => changeQuantity(item.id, delta)}
                onRemove={() => setPendingRemoval(item)}
              />
            ))}
          </ul>
          <aside
            aria-labelledby="cart-summary"
            className="rounded-2xl border border-ink/10 bg-white p-5 sm:p-6"
          >
            <h2 id="cart-summary" className="font-serif text-2xl">
              Tóm tắt giỏ hàng
            </h2>
            <dl className="mt-4 space-y-3">
              <div className="flex flex-wrap justify-between gap-2 text-sm">
                <dt className="text-muted">Số lượng</dt>
                <dd>{count}</dd>
              </div>
              <div className="flex flex-wrap justify-between gap-2 border-t border-ink/10 pt-3 font-semibold">
                <dt>Tạm tính</dt>
                <dd className="text-bronze">{formatPrice(subtotal)}</dd>
              </div>
            </dl>
            <p className="mt-4 text-sm leading-relaxed text-muted">
              Giỏ hàng được lưu trên thiết bị này. Đặt hàng trực tuyến đang được
              chuẩn bị.
            </p>
            <Link to="/shop" className="store-primary mt-5 w-full">
              Tiếp tục mua sắm <Icon name="arrow" className="size-4" />
            </Link>
          </aside>
        </div>
      )}
      <Confirm
        open={pendingRemoval !== null}
        title="Xóa sản phẩm khỏi giỏ?"
        description={pendingRemoval?.name}
        confirmLabel="Xóa sản phẩm"
        destructive
        onCancel={() => setPendingRemoval(null)}
        onConfirm={() => {
          removeItem(pendingRemoval.id);
          setPendingRemoval(null);
          showToast("Đã xóa sản phẩm khỏi giỏ.");
        }}
      />
    </section>
  );
}
