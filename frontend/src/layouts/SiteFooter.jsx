import { Link } from "react-router";
import Icon from "../components/ui/Icon.jsx";

const footerLink =
  "flex min-h-11 w-fit items-center rounded-sm text-sm text-canvas/80 underline-offset-4 hover:text-white hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-canvas";

export default function SiteFooter() {
  return (
    <footer className="bg-forest text-canvas">
      <div className="store-container grid grid-cols-2 gap-x-6 gap-y-5 py-9 sm:grid-cols-[1.5fr_1fr_1fr] sm:py-12">
        <div className="col-span-2 sm:col-span-1">
          <Link
            to="/"
            className="inline-flex min-h-11 items-center gap-2 rounded-md font-serif text-2xl tracking-tight focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-canvas"
          >
            <Icon name="watch" className="size-5 text-canvas/80" />
            PHP Đồng Hồ
          </Link>
        </div>
        <nav aria-label="Mua sắm">
          <p className="font-semibold">Mua sắm</p>
          <Link to="/shop" className={footerLink}>
            Cửa hàng
          </Link>
          <Link to="/cart" className={footerLink}>
            Giỏ hàng
          </Link>
          <Link to="/#purchase-info" className={footerLink}>
            Thông tin mua hàng
          </Link>
        </nav>
        <nav aria-label="Tài khoản và quản trị">
          <p className="font-semibold">Tài khoản</p>
          <Link to="/member" className={footerLink}>
            Thành viên
          </Link>
          <Link to="/admin" className={footerLink}>
            Quản trị
          </Link>
        </nav>
      </div>
    </footer>
  );
}
