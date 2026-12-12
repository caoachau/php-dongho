import { Link } from "react-router";
import Icon from "../components/ui/Icon.jsx";
import {
  storeInformation,
  storeInformationPath,
} from "../utils/storeInformation.js";

const footerLink =
  "flex min-h-10 w-fit items-center rounded-sm py-1.5 text-sm leading-snug wrap-anywhere text-canvas/85 underline-offset-4 hover:text-white hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-canvas";

export default function SiteFooter() {
  return (
    <footer
      id="site-footer"
      className="border-t-2 border-bronze bg-forest text-canvas"
    >
      <div className="store-container grid gap-8 py-9 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,3fr)] lg:gap-12 lg:py-12">
        <div className="min-w-0">
          <Link
            to="/"
            className="inline-flex min-h-11 items-center gap-2 rounded-md font-serif text-xl leading-snug font-medium tracking-tight sm:text-2xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-canvas"
          >
            <span className="grid size-10 shrink-0 place-items-center rounded-full border border-canvas/35">
              <Icon name="watch" className="size-5" />
            </span>
            PHP Đồng Hồ
          </Link>
          <Link to="/shop" className={`${footerLink} mt-2 gap-2`}>
            Xem cửa hàng <Icon name="arrow" className="size-4 shrink-0" />
          </Link>
        </div>
        <div className="grid min-w-0 items-start gap-x-5 gap-y-6 min-[360px]:grid-cols-2 md:grid-cols-3 lg:gap-x-8">
          {storeInformation.map(({ title, pages }) => (
            <nav key={title} aria-label={title} className="min-w-0">
              <h2 className="border-b border-canvas/20 pb-2 font-semibold">
                {title}
              </h2>
              <ul className="mt-2">
                {pages.map(({ slug, title }) => (
                  <li key={slug}>
                    <Link
                      to={storeInformationPath(slug)}
                      className={footerLink}
                    >
                      {title}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
      </div>
      <div className="border-t border-canvas/15 bg-ink/30">
        <div className="store-container flex flex-wrap items-center justify-between gap-x-5 gap-y-1 py-3">
          <p className="text-sm text-canvas/75">
            © {new Date().getFullYear()} PHP Đồng Hồ
          </p>
          <nav aria-label="Lối tắt mua sắm" className="flex flex-wrap gap-x-5">
            <Link to="/#purchase-info" className={footerLink}>
              Thông tin mua hàng
            </Link>
            <Link to="/cart" className={footerLink}>
              Giỏ hàng
            </Link>
            <Link to="/orders/lookup" className={footerLink}>
              Tra cứu đơn hàng
            </Link>
            <Link to="/member" className={footerLink}>
              Tài khoản
            </Link>
          </nav>
        </div>
      </div>
    </footer>
  );
}
