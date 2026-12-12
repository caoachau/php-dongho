import { useEffect, useId, useMemo, useRef, useState } from "react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router";
import { useCart } from "../components/cart/cartContext.js";
import ProductImage from "../components/ProductImage.jsx";
import ShippingForm from "../components/checkout/ShippingForm.jsx";
import ApiErrorState from "../components/ui/ApiErrorState.jsx";
import Button from "../components/ui/Button.jsx";
import Confirm from "../components/ui/Confirm.jsx";
import EmptyState from "../components/ui/EmptyState.jsx";
import Icon from "../components/ui/Icon.jsx";
import {
  checkoutOrderEnabled,
  checkoutQuoteEnabled,
  createCheckoutOrder,
  getCheckoutQuote,
} from "../services/checkout.js";
import { getProductForPurchase } from "../services/products.js";
import { getProductImageUrl } from "../utils/getProductImageUrl.js";
import { getProductPath } from "../utils/productPaths.js";
import {
  formatPrice,
  getNonNegativeNumber,
  isSaleDisabled,
} from "../utils/productValues.js";

function getLineIssue(product, quantity, price, stock) {
  if (!product || isSaleDisabled(product.status))
    return "Sản phẩm hiện không thể mua.";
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
  const shippingFormId = useId();
  const navigate = useNavigate();
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState({ status: "loading" });
  const [confirmRemoval, setConfirmRemoval] = useState(false);
  const [quoteResult, setQuoteResult] = useState(null);
  const [submission, setSubmission] = useState({ status: "idle" });
  const orderInFlight = useRef(false);
  const orderAttempt = useRef(null);
  const mounted = useRef(false);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;

    Promise.all(
      requests.map((item) =>
        getProductForPurchase(item, { signal, fresh: true }),
      ),
    ).then(
      (products) => {
        if (!signal.aborted)
          setResult((previous) => ({
            status: "ready",
            products,
            baseline: previous.baseline ?? products,
          }));
      },
      () => {
        if (!signal.aborted)
          setResult((previous) => ({
            status: "error",
            baseline: previous.baseline,
          }));
      },
    );

    return () => controller.abort();
  }, [attempt, requests]);

  const orderItems = useMemo(() => {
    if (result.status !== "ready") return null;
    const items = result.products.map((product, index) => {
      const units = quantity ?? requests[index].quantity;
      const price = getNonNegativeNumber(product?.price);
      const stock = getNonNegativeNumber(product?.stock);
      return getLineIssue(product, units, price, stock)
        ? null
        : { product_id: product.id, quantity: units };
    });
    return items.every(Boolean) ? items : null;
  }, [quantity, requests, result]);
  const quoteItems = checkoutQuoteEnabled ? orderItems : null;

  useEffect(() => {
    if (!quoteItems) return;
    const controller = new AbortController();
    const { signal } = controller;
    getCheckoutQuote(quoteItems, { signal }).then(
      (quote) => {
        if (!signal.aborted) setQuoteResult({ request: quoteItems, quote });
      },
      () => {
        if (!signal.aborted)
          setQuoteResult({ request: quoteItems, error: true });
      },
    );
    return () => controller.abort();
  }, [quoteItems]);

  function refresh() {
    setResult((previous) => ({
      status: "loading",
      baseline: previous.baseline,
    }));
    setAttempt((current) => current + 1);
  }

  const activeQuote = quoteResult?.request === quoteItems ? quoteResult : null;
  const quote = activeQuote?.quote;
  const lines = (result.products ?? []).map((product, index) => {
    const item = requests[index];
    const units = quantity ?? item.quantity;
    const catalogPrice = getNonNegativeNumber(product?.price);
    const quotedLine = quote?.lines.get(String(product?.id));
    const price = checkoutQuoteEnabled
      ? (quotedLine?.price ?? null)
      : catalogPrice;
    const stock = getNonNegativeNumber(product?.stock);
    // Values from the previous screen are only used to detect changes.
    const previousPrice = getNonNegativeNumber(
      item.price ?? result.baseline[index]?.price,
    );
    const previousStock = getNonNegativeNumber(
      item.stock ?? result.baseline[index]?.stock,
    );
    return {
      item,
      product,
      units,
      price,
      amount: checkoutQuoteEnabled ? quotedLine?.amount : catalogPrice * units,
      stock,
      priceChanged:
        price !== null && previousPrice !== null && price !== previousPrice,
      stockChanged:
        Number.isSafeInteger(stock) &&
        Number.isSafeInteger(previousStock) &&
        stock !== previousStock,
      issue: getLineIssue(product, units, catalogPrice, stock),
    };
  });
  const hasIssue = lines.some(({ issue }) => issue);
  const subtotal = lines.reduce(
    (total, line) => total + (line.issue ? 0 : line.price * line.units),
    0,
  );
  const totals = hasIssue
    ? null
    : checkoutQuoteEnabled
      ? quote
      : { subtotal, shippingFee: 0, total: subtotal };
  const submitting = submission.status === "submitting";
  const canSubmit = checkoutOrderEnabled && Boolean(orderItems && totals);

  async function placeOrder(shipping) {
    if (!canSubmit || orderInFlight.current) return;
    orderInFlight.current = true;
    setSubmission({ status: "submitting" });
    try {
      const payload = { ...shipping, items: orderItems, payment_method: "cod" };
      const serialized = JSON.stringify(payload);
      if (orderAttempt.current?.payload !== serialized) {
        orderAttempt.current = { payload: serialized, id: crypto.randomUUID() };
      }
      const order = await createCheckoutOrder(payload, orderAttempt.current.id);
      if (!mounted.current) return;
      navigate("/checkout/success", {
        replace: true,
        state: {
          order: {
            ...order,
            estimatedTotal: totals.total,
            quantity: orderItems.reduce((sum, item) => sum + item.quantity, 0),
          },
        },
      });
    } catch (error) {
      const response = error.cause?.response;
      const errors = response?.status === 422 ? response.data?.errors : null;
      const fieldErrors = Object.fromEntries(
        Object.entries(errors ?? {}).map(([field, messages]) => [
          field,
          Array.isArray(messages) ? messages.join(" ") : messages,
        ]),
      );
      setSubmission({
        status: "error",
        fieldErrors,
        message:
          Object.entries(fieldErrors).find(([field]) =>
            /^(items(?:\.|$)|payment_method$)/.test(field),
          )?.[1] ??
          (errors
            ? "Vui lòng kiểm tra thông tin đặt hàng."
            : response?.data?.message || error.message),
      });
      orderInFlight.current = false;
    }
  }

  return (
    <div className="mt-6 grid gap-5 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <div className="min-w-0 space-y-5">
        <ShippingForm
          id={shippingFormId}
          submitting={submitting}
          serverErrors={submission.fieldErrors}
          onEdit={() => {
            if (submission.status === "error")
              setSubmission({ status: "idle" });
          }}
          onPlaceOrder={placeOrder}
        />
        {result.status === "loading" ? (
          <p role="status" className="text-muted">
            Đang kiểm tra giá và tồn kho…
          </p>
        ) : result.status === "error" ? (
          <ApiErrorState
            title="Chưa xác nhận được giá và tồn kho"
            message="Kiểm tra kết nối rồi thử lại."
            onRetry={refresh}
          />
        ) : (
          <section
            aria-labelledby="checkout-items"
            className="min-w-0 store-panel p-4 sm:p-6"
          >
            <h2 id="checkout-items" className="store-panel-title">
              Sản phẩm đặt mua
            </h2>
            <ul className="mt-3 divide-y divide-ink/10">
              {lines.map(
                ({
                  item,
                  product,
                  units,
                  price,
                  amount,
                  stock,
                  priceChanged,
                  stockChanged,
                  issue,
                }) => {
                  const name = product?.name ?? item.name ?? "Sản phẩm đã chọn";
                  return (
                    <li
                      key={item.id || item.slug}
                      className="grid grid-cols-[4.5rem_minmax(0,1fr)] items-start gap-3 py-4 sm:grid-cols-[5.5rem_minmax(0,1fr)_auto]"
                    >
                      <ProductImage
                        src={
                          (product && getProductImageUrl(product)) || item.image
                        }
                        name={name}
                        className="aspect-square rounded-lg"
                      />
                      <div className="min-w-0">
                        <p className="font-semibold wrap-anywhere">{name}</p>
                        {product &&
                          price !== null &&
                          !isSaleDisabled(product.status) && (
                            <p className="mt-1 text-sm text-bronze">
                              Đơn giá hiện tại {formatPrice(price)}
                            </p>
                          )}
                        <p className="mt-1 text-sm text-muted">
                          Số lượng {units}
                        </p>
                        {priceChanged && (
                          <p
                            role="status"
                            className="mt-1 text-sm font-medium text-bronze"
                          >
                            Giá đã thay đổi. Đơn giá đã được cập nhật.
                          </p>
                        )}
                        {stockChanged && !issue && (
                          <p
                            role="status"
                            className="mt-1 text-sm font-medium text-bronze"
                          >
                            Tồn kho đã thay đổi. Hiện có {stock} sản phẩm.
                          </p>
                        )}
                        {onQuantityChange && (
                          <div className="mt-2 inline-flex items-center overflow-hidden rounded-lg border border-ink/15">
                            <button
                              type="button"
                              aria-label="Giảm số lượng"
                              disabled={submitting}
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
                                submitting || Boolean(issue) || units >= stock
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
                      {!issue && amount !== undefined && (
                        <p className="col-start-2 font-semibold text-bronze sm:col-start-auto">
                          {formatPrice(amount)}
                        </p>
                      )}
                    </li>
                  );
                },
              )}
            </ul>
          </section>
        )}
      </div>
      {result.status === "ready" && (
        <aside className="self-start store-panel p-5">
          <h2 className="store-panel-title">Tóm tắt đơn hàng</h2>
          <dl className="mt-4 space-y-3 text-sm">
            <div className="flex flex-wrap justify-between gap-2">
              <dt>Tiền hàng</dt>
              <dd className="font-semibold text-bronze">
                {totals ? formatPrice(totals.subtotal) : "—"}
              </dd>
            </div>
            <div className="flex flex-wrap justify-between gap-2">
              <dt>Phí giao hàng</dt>
              <dd>{totals ? formatPrice(totals.shippingFee) : "—"}</dd>
            </div>
            <div className="flex flex-wrap justify-between gap-2 border-t border-ink/10 pt-3 font-semibold">
              <dt>
                {checkoutQuoteEnabled ? "Tổng thanh toán" : "Tổng dự kiến"}
              </dt>
              <dd className="wrap-anywhere text-bronze">
                {totals ? formatPrice(totals.total) : "—"}
              </dd>
            </div>
            <div className="flex flex-wrap justify-between gap-2">
              <dt>Thanh toán</dt>
              <dd className="text-right">Khi nhận hàng (COD)</dd>
            </div>
          </dl>
          {quoteItems && !activeQuote && (
            <p role="status" className="mt-3 text-sm text-muted">
              Đang xác nhận tổng thanh toán…
            </p>
          )}
          {activeQuote?.error && (
            <p role="alert" className="mt-3 text-sm text-red-800">
              Chưa xác nhận được tổng thanh toán. Hãy kiểm tra lại.
            </p>
          )}
          <button
            type="button"
            onClick={refresh}
            disabled={submitting}
            className="store-link mt-2"
          >
            Kiểm tra lại giá và tồn kho
          </button>
          {!checkoutOrderEnabled && (
            <p className="mt-4 border-t border-ink/10 pt-3 text-sm text-muted">
              API đặt hàng chưa được kết nối.
            </p>
          )}
          {submission.status === "error" && (
            <p role="alert" className="mt-3 text-sm text-red-800">
              {submission.message}
            </p>
          )}
          {hasIssue ? (
            <Link to={backTo} className="store-primary mt-4 w-full">
              {backLabel}
            </Link>
          ) : (
            <Button
              type="submit"
              form={shippingFormId}
              value="place-order"
              disabled={!canSubmit}
              loading={submitting}
              loadingText="Đang đặt hàng…"
              className="mt-4 w-full"
            >
              Đặt hàng
            </Button>
          )}
        </aside>
      )}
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
  const { items, scope, status: cartStatus, retry } = useCart();
  const slug = params.get("product")?.trim();
  const id = params.get("product_id")?.trim();
  const direct = Boolean(slug || id);
  const rawQuantity = params.get("quantity") ?? "";
  const quantity = /^\d+$/.test(rawQuantity) ? Number(rawQuantity) : 0;
  const cartIds = state?.cartIds;
  const cartScope = state?.cartScope;
  const purchasePreview = state?.purchasePreview;
  const requests = useMemo(() => {
    if (direct) {
      const baseline =
        purchasePreview &&
        (slug ? purchasePreview.slug === slug : purchasePreview.id === id)
          ? purchasePreview
          : null;
      return [{ slug, id, price: baseline?.price, stock: baseline?.stock }];
    }
    return scope && cartScope === scope && Array.isArray(cartIds)
      ? items.filter((item) => cartIds.includes(item.id))
      : [];
  }, [cartIds, cartScope, direct, id, items, purchasePreview, scope, slug]);
  const backTo = direct ? getProductPath({ slug, id }) : "/cart";
  const backLabel = direct ? "Quay lại sản phẩm" : "Quay lại giỏ hàng";

  return (
    <section>
      <Link to={backTo} className="store-link mb-3">
        {backLabel}
      </Link>
      <h1 className="store-title">Rà soát đơn hàng</h1>
      {!direct && cartStatus === "loading" ? (
        <p role="status" className="mt-6 text-muted">
          Đang tải giỏ hàng…
        </p>
      ) : !direct && cartStatus === "error" ? (
        <ApiErrorState
          title="Không tải được giỏ hàng"
          message="Hãy tải lại giỏ để kiểm tra giá và tồn kho."
          onRetry={retry}
        />
      ) : requests.length > 0 &&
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
                    state,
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
