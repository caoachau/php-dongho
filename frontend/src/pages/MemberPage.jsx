import { Link } from "react-router";
import Icon from "../components/ui/Icon.jsx";

export default function MemberPage() {
  return (
    <section className="mx-auto max-w-xl rounded-2xl border border-ink/10 bg-white p-6 text-center sm:p-10">
      <div className="mx-auto grid size-14 place-items-center rounded-full bg-stone text-forest">
        <Icon name="user" className="size-6" />
      </div>
      <h1 className="store-title mt-4">Tài khoản của bạn</h1>
      <p className="mt-3 leading-relaxed text-muted">
        Đăng nhập và lịch sử đơn hàng đang được chuẩn bị.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link to="/shop" className="store-primary">
          Xem cửa hàng
        </Link>
        <Link to="/cart" className="store-secondary">
          Xem giỏ hàng
        </Link>
      </div>
    </section>
  );
}
