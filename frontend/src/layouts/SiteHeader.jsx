import { useId, useRef, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router";
import { useCart } from "../components/cart/cartContext.js";
import Icon from "../components/ui/Icon.jsx";

const navigation = [
  { to: "/", label: "Trang chủ" },
  { to: "/shop", label: "Cửa hàng" },
  { to: "/orders/lookup", label: "Tra cứu đơn" },
  { to: "/member", label: "Thành viên" },
];

const iconButton =
  "relative flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-lg text-forest hover:bg-stone focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bronze";

export default function SiteHeader() {
  const navigationId = useId();
  const menuButton = useRef(null);
  const [menuLocation, setMenuLocation] = useState(null);
  const location = useLocation();
  const navigate = useNavigate();
  const { count } = useCart();
  const menuOpen = menuLocation === location.key;
  const searchQuery =
    location.pathname === "/shop"
      ? (new URLSearchParams(location.search).get("q") ?? "")
      : "";

  function closeMenu() {
    setMenuLocation(null);
  }

  function searchProducts(event) {
    event.preventDefault();
    const query = new FormData(event.currentTarget).get("q").trim();
    const params = new URLSearchParams();
    if (query) params.set("q", query);

    closeMenu();
    navigate({
      pathname: "/shop",
      search: params.toString(),
      hash: "#products",
    });
  }

  return (
    <header
      className="border-b border-ink/10 bg-white"
      onKeyDown={(event) => {
        if (event.key === "Escape" && menuOpen) {
          event.preventDefault();
          closeMenu();
          menuButton.current?.focus();
        }
      }}
    >
      <div className="store-container grid grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-2 py-3 lg:grid-cols-[auto_minmax(0,1fr)_minmax(0,18rem)_auto] lg:gap-x-6 lg:py-4">
        <Link
          to="/"
          onClick={closeMenu}
          className="col-start-1 row-start-1 inline-flex min-h-11 w-fit min-w-0 items-center gap-2 rounded-lg font-serif text-lg leading-tight font-medium tracking-tight text-forest focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bronze sm:text-2xl"
        >
          <span className="grid size-9 shrink-0 place-items-center rounded-full border border-bronze/30 text-bronze">
            <Icon name="watch" className="size-5" />
          </span>
          PHP Đồng Hồ
        </Link>

        <NavLink
          to="/cart"
          onClick={closeMenu}
          aria-label={count ? `Giỏ hàng, ${count} sản phẩm` : "Giỏ hàng"}
          className={`${iconButton} col-start-2 row-start-1 lg:col-start-4 aria-[current=page]:bg-stone`}
        >
          <Icon name="bag" />
          {count > 0 && (
            <span
              aria-hidden="true"
              className="absolute top-0 right-0 inline-flex size-5 items-center justify-center rounded-full bg-forest text-[0.65rem] font-semibold text-white"
            >
              {count > 99 ? "99+" : count}
            </span>
          )}
        </NavLink>

        <button
          ref={menuButton}
          type="button"
          aria-controls={navigationId}
          aria-expanded={menuOpen}
          aria-label={menuOpen ? "Đóng menu" : "Mở menu"}
          onClick={() => setMenuLocation(menuOpen ? null : location.key)}
          className={`${iconButton} col-start-3 row-start-1 lg:hidden`}
        >
          <Icon name={menuOpen ? "close" : "menu"} />
        </button>

        <form
          role="search"
          aria-label="Tìm nhanh"
          onSubmit={searchProducts}
          className="col-span-full row-start-2 flex min-w-0 items-center rounded-lg border border-ink/15 bg-canvas focus-within:border-bronze lg:col-span-1 lg:col-start-3 lg:row-start-1"
        >
          <input
            key={searchQuery}
            type="search"
            name="q"
            defaultValue={searchQuery}
            aria-label="Tìm nhanh sản phẩm theo tên hoặc SKU"
            placeholder="Tìm tên đồng hồ hoặc SKU…"
            className="min-h-11 min-w-0 flex-1 rounded-lg px-3 text-base text-ink placeholder:text-muted focus:outline-none"
          />
          <button
            type="submit"
            aria-label="Tìm sản phẩm"
            className={iconButton}
          >
            <Icon name="search" className="size-[1.125rem]" />
          </button>
        </form>

        <nav
          id={navigationId}
          aria-label="Điều hướng chính"
          className={`col-span-full row-start-3 flex-col gap-1 border-t border-ink/10 pt-2 lg:col-span-1 lg:col-start-2 lg:row-start-1 lg:flex lg:flex-row lg:flex-wrap lg:justify-center lg:gap-1 lg:border-t-0 xl:gap-2 lg:pt-0 ${menuOpen ? "flex" : "hidden"}`}
        >
          {navigation.map(({ to, label }) => (
            <NavLink
              key={to}
              to={to}
              end={to !== "/member"}
              onClick={closeMenu}
              className="flex min-h-11 items-center rounded-md px-2.5 text-sm font-medium text-muted hover:bg-canvas hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bronze aria-[current=page]:bg-stone aria-[current=page]:font-semibold aria-[current=page]:text-forest"
            >
              {label}
            </NavLink>
          ))}
          <Link
            to="/admin"
            onClick={closeMenu}
            className="store-link justify-start px-3 lg:hidden"
          >
            Quản trị
          </Link>
        </nav>
      </div>
    </header>
  );
}
