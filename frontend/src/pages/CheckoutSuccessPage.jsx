import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router";
import Button from "../components/ui/Button.jsx";
import EmptyState from "../components/ui/EmptyState.jsx";
import Icon from "../components/ui/Icon.jsx";
import { formatPrice } from "../utils/productValues.js";

export default function CheckoutSuccessPage() {
  const { state } = useLocation();
  const order = state?.order;
  const headingRef = useRef(null);
  const codeRef = useRef(null);
  const [copyMessage, setCopyMessage] = useState("");

  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  async function copyOrderCode() {
    try {
      await navigator.clipboard.writeText(order.code);
      setCopyMessage("Đã sao chép mã đơn hàng.");
    } catch {
      const selection = window.getSelection();
      if (selection && codeRef.current) {
        selection.selectAllChildren(codeRef.current);
        setCopyMessage("Mã đã được chọn. Dùng phím tắt hoặc menu để sao chép.");
      } else {
        setCopyMessage("Hãy chọn và sao chép mã đơn hàng bên trên.");
      }
    }
  }

  if (!order?.code) {
    return (
      <EmptyState
        title="Chưa có xác nhận đơn hàng"
        description="Trang này hiển thị sau khi bạn đặt hàng thành công."
        action={
          <Link to="/shop" className="store-primary">
            Xem cửa hàng
          </Link>
        }
      />
    );
  }

  const hasConfirmedTotal = order.total !== null;

  return (
    <section
      aria-labelledby="checkout-success"
      className="mx-auto max-w-xl store-panel p-5 sm:p-8"
    >
      <span className="mb-4 grid size-12 place-items-center rounded-full bg-stone text-forest">
        <Icon name="check" className="size-6" />
      </span>
      <h1
        id="checkout-success"
        ref={headingRef}
        tabIndex={-1}
        className="store-title"
      >
        Đặt hàng thành công
      </h1>
      <div className="mt-5 rounded-xl bg-stone p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-sm text-muted">Mã đơn hàng</p>
            <strong
              ref={codeRef}
              className="block text-lg text-forest wrap-anywhere"
            >
              {order.code}
            </strong>
          </div>
          <Button onClick={copyOrderCode}>Sao chép mã</Button>
        </div>
        <p role="status" className="mt-2 text-sm text-forest empty:mt-0">
          {copyMessage}
        </p>
      </div>
      <dl className="mt-5 space-y-3 text-sm">
        <div className="flex flex-wrap justify-between gap-x-4 gap-y-1">
          <dt>Số lượng sản phẩm</dt>
          <dd>{order.quantity}</dd>
        </div>
        <div className="flex flex-wrap justify-between gap-x-4 gap-y-1">
          <dt>Thanh toán</dt>
          <dd>Khi nhận hàng (COD)</dd>
        </div>
        <div className="flex flex-wrap justify-between gap-x-4 gap-y-1 border-t border-ink/10 pt-3 font-semibold">
          <dt>{hasConfirmedTotal ? "Tổng đơn hàng" : "Tổng dự kiến"}</dt>
          <dd className="text-bronze">
            {formatPrice(order.total ?? order.estimatedTotal)}
          </dd>
        </div>
      </dl>
      <div className="mt-5 flex flex-wrap gap-3">
        <Link
          to="/orders/lookup"
          state={{ orderCode: order.code }}
          className="store-primary"
        >
          Tra cứu đơn hàng
        </Link>
        <Link to="/shop" className="store-secondary">
          Tiếp tục mua sắm
        </Link>
      </div>
    </section>
  );
}
