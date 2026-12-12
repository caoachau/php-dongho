import { useEffect, useState } from "react";
import {
  Link,
  Navigate,
  useLocation,
  useParams,
  useSearchParams,
} from "react-router";
import MemberWorkspace from "../layouts/MemberWorkspace.jsx";
import ProductPagination from "../components/ProductPagination.jsx";
import { useMemberSession } from "../components/cart/sessionContext.js";
import ApiErrorState from "../components/ui/ApiErrorState.jsx";
import EmptyState from "../components/ui/EmptyState.jsx";
import FormField from "../components/ui/FormField.jsx";
import { isExpiredSession } from "../services/member.js";
import { getMemberOrder, getMemberOrders } from "../services/orders.js";
import { orderStatuses } from "../utils/orderStatus.js";
import { formatPrice } from "../utils/productValues.js";

const historyPath = "/member/orders";
const dateFormat = new Intl.DateTimeFormat("vi-VN", {
  dateStyle: "medium",
  timeStyle: "short",
});

function orderDate(value) {
  const date = Date.parse(value);
  return Number.isFinite(date) ? dateFormat.format(date) : "—";
}

function historyLink(page, status) {
  const query = new URLSearchParams();
  if (status) query.set("status", status);
  if (page > 1) query.set("page", String(page));
  return { pathname: historyPath, search: query.toString() };
}

function OrderDetails({ order }) {
  return (
    <article className="mt-5 store-panel p-5">
      <h2 className="store-panel-title wrap-anywhere">
        Đơn {order.order_code}
      </h2>
      <p className="mt-2 text-sm text-muted">
        {orderDate(order.created_at)} ·{" "}
        {orderStatuses.get(order.status) ?? "Đang cập nhật"}
      </p>
      {order.items.length > 0 && (
        <ul
          aria-label="Sản phẩm trong đơn"
          className="mt-4 divide-y divide-ink/10"
        >
          {order.items.map((item) => (
            <li
              key={item.id}
              className="flex flex-wrap justify-between gap-2 py-3"
            >
              <div className="min-w-0">
                <p className="font-medium wrap-anywhere">{item.product_name}</p>
                <p className="mt-1 text-sm text-muted">
                  {item.quantity} × {formatPrice(item.unit_price)}
                </p>
              </div>
              <p className="text-bronze">{formatPrice(item.subtotal)}</p>
            </li>
          ))}
        </ul>
      )}
      <dl className="mt-3 space-y-2 border-t border-ink/10 pt-3 text-sm">
        <div className="flex justify-between gap-3">
          <dt>Tiền hàng</dt>
          <dd>{formatPrice(order.subtotal)}</dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt>Phí giao hàng</dt>
          <dd>{formatPrice(order.shipping_fee)}</dd>
        </div>
        {order.payment_method === "cod" && (
          <div className="flex justify-between gap-3">
            <dt>Thanh toán</dt>
            <dd>Khi nhận hàng (COD)</dd>
          </div>
        )}
        <div className="flex justify-between gap-3 font-semibold">
          <dt>Tổng đơn hàng</dt>
          <dd className="text-bronze">{formatPrice(order.total_amount)}</dd>
        </div>
      </dl>
    </article>
  );
}

export default function MemberOrdersPage() {
  const { orderCode } = useParams();
  const { state } = useLocation();
  const [params, setParams] = useSearchParams();
  const { expire, user } = useMemberSession();
  const userId = user.id;
  const maybePage = Number(params.get("page"));
  const page =
    Number.isSafeInteger(maybePage) && maybePage > 0 && maybePage <= 1_000_000
      ? maybePage
      : 1;
  const statusParam = params.get("status");
  const status = orderStatuses.has(statusParam) ? statusParam : "";
  const [attempt, setAttempt] = useState(0);
  const [response, setResponse] = useState(null);
  const requestKey = JSON.stringify([userId, orderCode, page, status, attempt]);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    const request = orderCode
      ? getMemberOrder(orderCode, { signal })
      : getMemberOrders({ page, status, signal });
    request.then(
      (data) => {
        if (!signal.aborted) setResponse({ key: requestKey, data });
      },
      (error) => {
        if (signal.aborted) return;
        if (isExpiredSession(error)) expire();
        else setResponse({ key: requestKey, error });
      },
    );
    return () => controller.abort();
  }, [expire, orderCode, page, requestKey, status]);

  const result = response?.key === requestKey ? response : null;
  const orders = result?.data?.orders;
  const pagination = result?.data?.pagination;
  const notFound = orderCode && result?.error?.cause?.response?.status === 404;
  const backLink = orderCode
    ? { pathname: historyPath, search: state?.historySearch ?? "" }
    : "/member";

  if (pagination && pagination.currentPage > pagination.lastPage) {
    return <Navigate to={historyLink(pagination.lastPage, status)} replace />;
  }

  return (
    <MemberWorkspace>
      <section className="min-w-0">
        <Link to={backLink} className="store-link mb-3">
          {orderCode ? "Về lịch sử đơn hàng" : "Về hồ sơ cá nhân"}
        </Link>
        <h1 className="section-title">
          {orderCode ? "Chi tiết đơn hàng" : "Lịch sử đơn hàng"}
        </h1>
        {!orderCode && (
          <div className="mt-4 max-w-xs">
            <FormField
              as="select"
              label="Trạng thái đơn hàng"
              value={status}
              onChange={(event) =>
                setParams(historyLink(1, event.target.value).search)
              }
            >
              <option value="">Tất cả trạng thái</option>
              {[...orderStatuses].map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </FormField>
          </div>
        )}

        {!result ? (
          <p role="status" className="mt-5 text-muted">
            Đang tải đơn hàng…
          </p>
        ) : notFound ? (
          <EmptyState className="mt-5" title="Không tìm thấy đơn hàng" />
        ) : result.error ? (
          <div className="mt-5">
            <ApiErrorState
              title="Chưa tải được đơn hàng"
              message={result.error.message}
              onRetry={() => setAttempt((current) => current + 1)}
            />
          </div>
        ) : orderCode ? (
          <OrderDetails order={result.data} />
        ) : orders.length === 0 ? (
          <EmptyState
            className="mt-5"
            title={
              status ? "Không có đơn ở trạng thái này" : "Bạn chưa có đơn hàng"
            }
          />
        ) : (
          <>
            <ul aria-label="Đơn hàng của bạn" className="mt-5 space-y-3">
              {orders.map((order) => (
                <li key={order.order_code}>
                  <Link
                    to={`${historyPath}/${encodeURIComponent(order.order_code)}`}
                    state={{ historySearch: historyLink(page, status).search }}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-ink/10 bg-white p-4 hover:border-bronze focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bronze"
                  >
                    <div className="min-w-0">
                      <p className="font-semibold text-forest wrap-anywhere">
                        {order.order_code}
                      </p>
                      <p className="mt-1 text-sm text-muted">
                        {orderDate(order.created_at)}
                      </p>
                    </div>
                    <div className="text-sm">
                      <p>
                        {orderStatuses.get(order.status) ?? "Đang cập nhật"}
                      </p>
                      <p className="mt-1 font-semibold text-bronze">
                        {formatPrice(order.total_amount)}
                      </p>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
            <ProductPagination
              {...pagination}
              pageLink={(nextPage) => historyLink(nextPage, status)}
              label="Phân trang đơn hàng"
            />
          </>
        )}
      </section>
    </MemberWorkspace>
  );
}
