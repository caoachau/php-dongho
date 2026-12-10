import { Link } from "react-router";
import Icon from "./ui/Icon.jsx";

export default function PurchaseInfo() {
  return (
    <section
      id="purchase-info"
      aria-labelledby="purchase-info-title"
      className="mt-10 sm:mt-14"
    >
      <h2 id="purchase-info-title" className="section-title">
        Thông tin mua hàng
      </h2>
      <dl className="mt-5 grid divide-y divide-ink/10 rounded-2xl border border-ink/10 bg-stone sm:grid-cols-3 sm:divide-x sm:divide-y-0">
        <div className="min-w-0 p-4 sm:p-5">
          <dt className="flex items-center gap-2 font-semibold text-ink">
            <Icon name="payment" className="size-5 text-bronze" /> Thanh toán
          </dt>
          <dd className="mt-2 text-sm leading-relaxed text-muted">
            Dự kiến thanh toán khi nhận hàng (COD).
          </dd>
        </div>
        <div className="min-w-0 p-4 sm:p-5">
          <dt className="flex items-center gap-2 font-semibold text-ink">
            <Icon name="shipping" className="size-5 text-bronze" /> Giao hàng
          </dt>
          <dd className="mt-2 text-sm leading-relaxed text-muted">
            Dự kiến giao theo địa chỉ nhận hàng ghi trên đơn.
          </dd>
        </div>
        <div className="min-w-0 p-4 sm:p-5">
          <dt className="flex items-center gap-2 font-semibold text-ink">
            <Icon name="help" className="size-5 text-bronze" /> Hỗ trợ sản phẩm
          </dt>
          <dd className="mt-2 text-sm leading-relaxed text-muted">
            Xem ảnh, giá và tình trạng còn hàng trên trang chi tiết.
            <Link to="/shop" className="store-link mt-1">
              Xem thông tin sản phẩm
            </Link>
          </dd>
        </div>
      </dl>
    </section>
  );
}
