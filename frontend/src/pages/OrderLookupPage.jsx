import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router";
import CancelOrderAction from "../components/checkout/CancelOrderAction.jsx";
import Button from "../components/ui/Button.jsx";
import FormField from "../components/ui/FormField.jsx";
import Icon from "../components/ui/Icon.jsx";
import {
  guestOrderCancelEnabled,
  guestOrderLookupEnabled,
  lookupGuestOrder,
} from "../services/orders.js";
import {
  isVietnamesePhone,
  normalizeVietnamesePhone,
} from "../utils/phoneNumber.js";
import { formatPrice } from "../utils/productValues.js";
import { orderStatuses } from "../utils/orderStatus.js";

function parseContact(value) {
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
    return { receiver_email: value };
  }
  const phone = normalizeVietnamesePhone(value);
  return isVietnamesePhone(phone) ? { receiver_phone: phone } : null;
}

export default function OrderLookupPage() {
  const { state } = useLocation();
  const pending = useRef(null);
  const [errors, setErrors] = useState({});
  const [result, setResult] = useState({ status: "idle" });

  useEffect(() => () => pending.current?.abort(), []);

  function clearResult() {
    pending.current?.abort();
    pending.current = null;
    setErrors({});
    setResult({ status: "idle" });
  }

  async function submit(event) {
    event.preventDefault();
    if (!guestOrderLookupEnabled || pending.current) return;
    const form = event.currentTarget;
    const values = new FormData(form);
    const orderCode = String(values.get("order_code") ?? "").trim();
    const contact = parseContact(String(values.get("contact") ?? "").trim());
    const fieldErrors = {};
    if (!orderCode) fieldErrors.order_code = "Vui lòng nhập mã đơn hàng.";
    if (!contact) fieldErrors.contact = "Nhập số điện thoại hoặc email hợp lệ.";
    setErrors(fieldErrors);
    const firstInvalid = Object.keys(fieldErrors)[0];
    if (firstInvalid) {
      setResult({ status: "idle" });
      form.elements.namedItem(firstInvalid)?.focus();
      return;
    }

    const controller = new AbortController();
    pending.current = controller;
    const { signal } = controller;
    setResult({ status: "loading" });
    try {
      const order = await lookupGuestOrder(orderCode, contact, { signal });
      if (!signal.aborted) {
        setResult(
          order ? { status: "found", order, contact } : { status: "notFound" },
        );
      }
    } catch (error) {
      if (!signal.aborted) {
        const status = error.cause?.response?.status;
        const message =
          status === 429
            ? "Bạn đã tra cứu quá nhiều lần. Vui lòng thử lại sau."
            : status === 422
              ? "Kiểm tra lại mã đơn và thông tin liên hệ."
              : "Chưa thể tra cứu đơn hàng. Vui lòng thử lại.";
        setResult({ status: "error", message });
      }
    } finally {
      if (pending.current === controller) pending.current = null;
    }
  }

  return (
    <section
      aria-labelledby="order-lookup-title"
      className="mx-auto max-w-xl store-panel p-5 sm:p-8"
    >
      <span className="mb-4 grid size-11 place-items-center rounded-full bg-stone text-bronze">
        <Icon name="orders" className="size-5" />
      </span>
      <h1 id="order-lookup-title" className="store-title">
        Tra cứu đơn hàng
      </h1>
      <p className="mt-2 text-sm text-muted">
        Nhập mã đơn và số điện thoại hoặc email bạn đã dùng khi đặt hàng.
      </p>
      {!guestOrderLookupEnabled && (
        <p role="status" className="mt-3 text-sm text-muted">
          API tra cứu đơn hàng chưa được kết nối.
        </p>
      )}
      <form
        noValidate
        autoComplete="off"
        onChange={clearResult}
        onSubmit={submit}
        className="mt-5 space-y-4"
      >
        <FormField
          as="input"
          name="order_code"
          label="Mã đơn hàng"
          defaultValue={state?.orderCode ?? ""}
          maxLength={50}
          spellCheck={false}
          required
          error={errors.order_code}
        />
        <FormField
          as="input"
          name="contact"
          label="Số điện thoại hoặc email"
          maxLength={255}
          autoCapitalize="none"
          spellCheck={false}
          required
          error={errors.contact}
        />
        <Button
          type="submit"
          disabled={!guestOrderLookupEnabled}
          loading={result.status === "loading"}
          loadingText="Đang tra cứu…"
          className="w-full sm:w-auto"
        >
          Tra cứu
        </Button>
      </form>
      {result.status === "notFound" && (
        <p role="status" className="mt-4 text-sm text-muted">
          Không tìm thấy đơn hàng khớp với thông tin đã nhập.
        </p>
      )}
      {result.status === "error" && (
        <p role="alert" className="mt-4 text-sm text-red-800">
          {result.message}
        </p>
      )}
      {result.status === "found" && (
        <section
          aria-labelledby="lookup-order-result"
          className="mt-5 rounded-xl bg-stone p-4"
        >
          <h2 id="lookup-order-result" className="store-panel-title">
            Thông tin đơn hàng
          </h2>
          <dl className="mt-3 space-y-2 text-sm">
            <div className="flex flex-wrap justify-between gap-x-4">
              <dt>Mã đơn hàng</dt>
              <dd className="font-semibold wrap-anywhere">
                {result.order.code}
              </dd>
            </div>
            <div className="flex flex-wrap justify-between gap-x-4">
              <dt>Trạng thái</dt>
              <dd>
                {orderStatuses.get(result.order.status) ?? "Đang cập nhật"}
              </dd>
            </div>
            {result.order.total !== null && (
              <div className="flex flex-wrap justify-between gap-x-4">
                <dt>Tổng đơn hàng</dt>
                <dd className="font-semibold text-bronze">
                  {formatPrice(result.order.total)}
                </dd>
              </div>
            )}
          </dl>
          {result.cancelled && (
            <p role="status" className="mt-3 text-sm text-forest">
              Đã hủy đơn hàng.
            </p>
          )}
          {guestOrderCancelEnabled && result.order.canCancel && (
            <CancelOrderAction
              orderCode={result.order.code}
              contact={result.contact}
              onCancelled={() =>
                setResult({
                  status: "found",
                  order: {
                    ...result.order,
                    status: "cancelled",
                    canCancel: false,
                  },
                  cancelled: true,
                })
              }
              onOrderChanged={() =>
                setResult({
                  status: "error",
                  message:
                    "Đơn hàng không còn đủ điều kiện hủy. Vui lòng tra cứu lại.",
                })
              }
            />
          )}
        </section>
      )}
    </section>
  );
}
