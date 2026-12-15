import { NavLink, Outlet } from "react-router";
import { useMemberSession } from "../components/cart/sessionContext.js";
import Icon from "../components/ui/Icon.jsx";

const links = [
  { to: "/admin/products", label: "Sản phẩm", icon: "watch", end: true },
  { to: "/admin/brands", label: "Thương hiệu", icon: "filter" },
];

export default function AdminLayout() {
  const session = useMemberSession();
  return (
    <section className="space-y-6">
      <div className="store-banner flex flex-wrap items-center justify-between gap-4 px-6 py-7 sm:px-8">
        <div>
          <p className="text-xs font-semibold tracking-[0.18em] text-canvas/75 uppercase">
            Không gian quản trị
          </p>
          <h1 className="mt-2 font-serif text-3xl sm:text-4xl">
            Quản lý cửa hàng
          </h1>
          <p className="mt-2 text-sm text-canvas/75">
            Danh mục sản phẩm và thương hiệu
          </p>
        </div>
        <div className="flex items-center gap-3 rounded-xl border border-canvas/20 bg-white/5 px-4 py-3">
          <span className="grid size-10 place-items-center rounded-full border border-canvas/25">
            <Icon name="user" />
          </span>
          <div>
            <p className="font-semibold">{session.user?.name}</p>
            <p className="text-xs text-canvas/70">Quản trị viên</p>
          </div>
        </div>
      </div>
      <div className="grid gap-6 lg:grid-cols-[220px_minmax(0,1fr)]">
        <aside className="store-panel h-fit p-3 lg:sticky lg:top-6">
          <p className="px-3 pt-2 pb-3 text-xs font-semibold tracking-wider text-muted uppercase">
            Quản lý
          </p>
          <nav
            aria-label="Điều hướng quản trị"
            className="grid gap-1 sm:grid-cols-2 lg:grid-cols-1"
          >
            {links.map(({ to, label, icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  `flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-bronze ${isActive ? "bg-stone text-forest" : "text-muted hover:bg-canvas hover:text-ink"}`
                }
              >
                <Icon name={icon} className="size-5" />
                {label}
              </NavLink>
            ))}
          </nav>
        </aside>
        <div className="min-w-0">
          <Outlet />
        </div>
      </div>
    </section>
  );
}
