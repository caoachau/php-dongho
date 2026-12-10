import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useSearchParams } from "react-router";
import { useCart } from "../components/cart/cartContext.js";
import ProductImage from "../components/ProductImage.jsx";
import ApiErrorState from "../components/ui/ApiErrorState.jsx";
import Button from "../components/ui/Button.jsx";
import Confirm from "../components/ui/Confirm.jsx";
import EmptyState from "../components/ui/EmptyState.jsx";
import Icon from "../components/ui/Icon.jsx";
import { getProductForPurchase } from "../services/products.js";
import { getProductImageUrl } from "../utils/getProductImageUrl.js";
import { getProductPath } from "../utils/productPaths.js";
import {
  formatPrice,
  getNonNegativeNumber,
  isSaleDisabled,
} from "../utils/productValues.js";

function getLineIssue(product, quantity, price) {
  if (!product || isSaleDisabled(product.status))
    return "Sản phẩm hiện không thể mua.";
  const stock = getNonNegativeNumber(product.stock);
  if (!Number.isSafeInteger(stock) || price === null)
    return "Chưa xác nhận được giá hoặc tồn kho.";
  if (stock === 0) return "Sản phẩm đã hết hàng.";
  if (stock < quantity)
    return `Chỉ còn ${stock} sản phẩm. Hãy chỉnh lại số lượng.`;
  return null;
}

const quantityButton =
  "grid size-11 place-items-center text-forest enabled:hover:bg-stone focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-bronze disabled:opacity-40";

function CheckoutReview({
  requests,
  quantity,
  onQuantityChange,
  backTo,
  backLabel,
}) {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState(null);
  const [confirmRemoval, setConfirmRemoval] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;

    Promise.all(
      requests.map((item) => getProductForPurchase(item, { signal })),
    ).then(
      (products) => {
        if (!signal.aborted) setResult({ products });
      },
      () => {
        if (!signal.aborted) setResult({ error: true });
      },
    );

    return () => controller.abort();
  }, [attempt, requests]);

  if (!result)
    return (
      <p role="status" className="mt-6 text-muted">
        Đang kiểm tra giá và tồn kho…
      </p>
    );
  if (result.error) {
    return (
      <ApiErrorState
        title="Không tải được thông tin đơn hàng"
        message="Kiểm tra kết nối rồi thử lại."
        onRetry={() => {
          setResult(null);
          setAttempt((current) => current + 1);
        }}
      />
    );
  }

  const lines = result.products.map((product, index) => {
    const item = requests[index];
    const units = quantity ?? item.quantity;
    const price = getNonNegativeNumber(product?.price);
    return {
      item,
      product,
      units,
      price,
      issue: getLineIssue(product, units, price),
    };
  });
  const hasIssue = lines.some(({ issue }) => issue);
  const subtotal = lines.reduce(
    (total, line) => total + (line.issue ? 0 : line.price * line.units),
    0,
  );

  return (
    <div className="mt-6 grid gap-5 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <section
        aria-labelledby="checkout-items"
        className="min-w-0 rounded-2xl border border-ink/10 bg-white p-4 sm:p-6"
      >
        <h2 id="checkout-items" className="font-serif text-2xl">
          Sản phẩm đặt mua
        </h2>
        <ul className="mt-3 divide-y divide-ink/10">
          {lines.map(({ item, product, units, price, issue }) => {
            const name = product?.name ?? item.name ?? "Sản phẩm đã chọn";
            return (
              <li
                key={item.id || item.slug}
                className="grid grid-cols-[4.5rem_minmax(0,1fr)] items-start gap-3 py-4 sm:grid-cols-[5.5rem_minmax(0,1fr)_auto]"
              >
                <ProductImage
                  src={(product && getProductImageUrl(product)) || item.image}
                  name={name}
                  className="aspect-square rounded-lg"
                />
                <div className="min-w-0">
                  <p className="font-semibold wrap-anywhere">{name}</p>
                  <p className="mt-1 text-sm text-muted">Số lượng {units}</p>
                  {onQuantityChange && (
                    <div className="mt-2 inline-flex items-center overflow-hidden rounded-lg border border-ink/15">
                      <button
                        type="button"
                        aria-label="Giảm số lượng"
                        onClick={() => {
                          if (units === 1) setConfirmRemoval(true);
                          else onQuantityChange(units - 1);
                        }}
                        className={quantityButton}
                      >
                        <Icon name="minus" className="size-4" />
                      </button>
                      <span className="min-w-7 text-center text-sm font-semibold tabular-nums">
                        {units}
                      </span>
                      <button
                        type="button"
                        aria-label="Tăng số lượng"
                        disabled={
                          Boolean(issue) || units >= Number(product?.stock)
                        }
                        onClick={() => onQuantityChange(units + 1)}
                        className={quantityButton}
                      >
                        <Icon name="plus" className="size-4" />
                      </button>
                    </div>
                  )}
                  {issue && (
                    <p className="mt-1 text-sm text-red-800">{issue}</p>
                  )}
                </div>
                {!issue && (
                  <p className="col-start-2 font-semibold text-bronze sm:col-start-auto">
                    {formatPrice(price * units)}
                  </p>
                )}
              </li>
            );
          })}
        </ul>
      </section>
      <aside className="self-start rounded-2xl border border-ink/10 bg-white p-5">
        <h2 className="font-serif text-2xl">Tóm tắt đơn hàng</h2>
        <dl className="mt-4 space-y-3 text-sm">
          <div className="flex flex-wrap justify-between gap-2">
            <dt>Tạm tính</dt>
            <dd className="font-semibold text-bronze">
              {hasIssue ? "—" : formatPrice(subtotal)}
            </dd>
          </div>
          <div className="flex flex-wrap justify-between gap-2">
            <dt>Phí giao hàng</dt>
            <dd className="text-muted">Chưa tính</dd>
          </div>
        </dl>
        <p className="mt-4 border-t border-ink/10 pt-3 text-sm text-muted">
          Tạo đơn và thanh toán sẽ khả dụng khi API đặt hàng được kết nối.
        </p>
        {hasIssue ? (
          <Link to={backTo} className="store-primary mt-4 w-full">
            {backLabel}
          </Link>
        ) : (
          <Button disabled className="mt-4 w-full">
            Đặt hàng
          </Button>
        )}
      </aside>
      {onQuantityChange && (
        <Confirm
          open={confirmRemoval}
          title="Bỏ sản phẩm khỏi đơn đang rà soát?"
          description="Giảm số lượng về 0 sẽ bỏ sản phẩm khỏi đơn đang rà soát. Bạn có chắc chắn muốn bỏ?"
          confirmLabel="Bỏ sản phẩm"
          destructive
          onCancel={() => setConfirmRemoval(false)}
          onConfirm={() => {
            setConfirmRemoval(false);
            onQuantityChange(0);
          }}
        />
      )}
    </div>
  );
}

export default function CheckoutPage() {
  const [params, setParams] = useSearchParams();
  const { state } = useLocation();
  const { items } = useCart();
  const slug = params.get("product")?.trim();
  const id = params.get("product_id")?.trim();
  const direct = Boolean(slug || id);
  const rawQuantity = params.get("quantity") ?? "";
  const quantity = /^\d+$/.test(rawQuantity) ? Number(rawQuantity) : 0;
  const cartIds = state?.cartIds;
  const requests = useMemo(() => {
    if (direct) return [{ slug, id }];
    return Array.isArray(cartIds)
      ? items.filter((item) => cartIds.includes(item.id))
      : [];
  }, [cartIds, direct, id, items, slug]);
  const backTo = direct ? getProductPath({ slug, id }) : "/cart";
  const backLabel = direct ? "Quay lại sản phẩm" : "Quay lại giỏ hàng";

  return (
    <section>
      <Link to={backTo} className="store-link mb-3">
        {backLabel}
      </Link>
      <h1 className="store-title">Rà soát đơn hàng</h1>
      {requests.length > 0 &&
      (!direct || (Number.isSafeInteger(quantity) && quantity > 0)) ? (
        <CheckoutReview
          key={JSON.stringify(
            requests.map(({ id, slug, quantity }) => [id, slug, quantity]),
          )}
          requests={requests}
          quantity={direct ? quantity : undefined}
          onQuantityChange={
            direct
              ? (next) => {
                  const updated = new URLSearchParams(params);
                  updated.set("quantity", String(next));
                  setParams(updated, {
                    replace: true,
                    preventScrollReset: true,
                  });
                }
              : undefined
          }
          backTo={backTo}
          backLabel={backLabel}
        />
      ) : (
        <EmptyState
          className="mt-6"
          title="Chưa có sản phẩm để mua"
          description="Chọn sản phẩm và số lượng trước khi tiếp tục."
          action={
            <Link to={direct ? backTo : "/shop"} className="store-primary">
              {direct ? backLabel : "Xem cửa hàng"}
            </Link>
          }
        />
      )}
    </section>
  );
}
