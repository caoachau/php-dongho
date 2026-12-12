import { useState } from "react";
import { Link, NavLink } from "react-router";
import { useMemberSession } from "../components/cart/sessionContext.js";
import Icon from "../components/ui/Icon.jsx";

const accountLinks = [
  { to: "/member", label: "Hồ sơ cá nhân", icon: "user" },
  { to: "/member/orders", label: "Đơn hàng của tôi", icon: "orders" },
  { to: "/cart", label: "Giỏ hàng", icon: "bag" },
];

const memberSinceFormat = new Intl.DateTimeFormat("vi-VN", {
  month: "2-digit",
  year: "numeric",
});

function MemberBanner({ user }) {
  const name = user.name?.trim();
  const nameParts = name?.split(/\s+/) ?? [];
  const initials = [nameParts[0], nameParts.length > 1 ? nameParts.at(-1) : ""]
    .map((part) => Array.from(part ?? "")[0] ?? "")
    .join("")
    .toLocaleUpperCase("vi-VN");
  const joined = Date.parse(user.created_at);

  return (
    <div className="store-banner relative isolate px-5 py-6 sm:px-8 sm:py-8">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 right-[-3rem] -z-10 size-80 rounded-full border border-canvas/10 shadow-[0_0_0_22px_#f7f5f00b,0_0_0_46px_#f7f5f008]"
      />
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-5">
        <div className="flex min-w-0 items-center gap-4">
          <div
            aria-hidden="true"
            className="grid size-14 shrink-0 place-items-center rounded-full border border-[#e3c6a1]/65 bg-[#e3c6a1]/10 font-serif text-2xl text-[#f5dfbf] sm:size-18 sm:text-3xl"
          >
            {initials || <Icon name="user" className="size-6" />}
          </div>
          <div className="min-w-0">
            <p className="text-xs text-canvas/80 sm:text-sm">
              {Number.isFinite(joined)
                ? `Thành viên từ ${memberSinceFormat.format(joined)}`
                : "Tài khoản thành viên"}
            </p>
            <p className="mt-1 font-serif text-2xl leading-tight wrap-anywhere sm:text-4xl">
              {name || "Thành viên"}
            </p>
          </div>
        </div>
        <Link
          to="/shop"
          className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-canvas/35 px-4 text-sm font-semibold text-canvas hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-canvas"
        >
          Tiếp tục mua sắm <Icon name="arrow" className="size-4" />
        </Link>
      </div>
    </div>
  );
}

function AccountMenu({ pending, onLogout }) {
  return (
    <aside className="store-panel self-start p-2.5 sm:p-3 lg:sticky lg:top-6">
      <h2 className="px-3 pt-2 pb-3 text-sm font-semibold text-ink max-lg:sr-only">
        Tài khoản
      </h2>
      <nav aria-label="Khu vực tài khoản">
        <ul className="grid grid-cols-3 gap-1 lg:grid-cols-1">
          {accountLinks.map(({ to, label, icon }) => (
            <li key={to} className="min-w-0">
              <NavLink
                to={to}
                end={to !== "/member/orders"}
                className="flex min-h-15 min-w-0 flex-col items-center justify-center gap-1 rounded-xl px-1.5 py-2 text-center text-xs font-medium text-muted hover:bg-canvas focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bronze aria-[current=page]:bg-stone aria-[current=page]:font-semibold aria-[current=page]:text-forest sm:text-sm lg:min-h-12 lg:flex-row lg:justify-start lg:gap-3 lg:px-3 lg:text-left"
              >
                <Icon name={icon} className="size-4.5 shrink-0" />
                <span className="wrap-anywhere">{label}</span>
                <Icon
                  name="chevronRight"
                  className="ml-auto hidden size-3.5 shrink-0 text-bronze lg:block"
                />
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
      <div className="mt-2 border-t border-ink/10 pt-2">
        <button
          type="button"
          onClick={onLogout}
          disabled={Boolean(pending)}
          className="flex min-h-11 w-full items-center justify-center gap-2 rounded-lg px-3 text-sm font-medium text-muted hover:bg-canvas hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bronze disabled:opacity-60 lg:justify-start"
        >
          <Icon name="logout" className="size-4.5" />
          {pending === "logout" ? "Đang đăng xuất…" : "Đăng xuất"}
        </button>
      </div>
    </aside>
  );
}

export default function MemberWorkspace({ busy = false, children }) {
  const session = useMemberSession();
  const [signingOut, setSigningOut] = useState(false);
  const [error, setError] = useState("");

  async function logout() {
    if (busy || signingOut) return;
    setSigningOut(true);
    setError("");
    try {
      await session.logout();
    } catch (failure) {
      setError(failure.message);
    } finally {
      setSigningOut(false);
    }
  }

  return (
    <div className="mx-auto max-w-6xl">
      <nav aria-label="Vị trí hiện tại" className="store-breadcrumb">
        <Link to="/" className="store-link">
          Trang chủ
        </Link>
        <Icon name="chevronRight" className="size-3" />
        <span aria-current="page">Tài khoản</span>
      </nav>
      <MemberBanner user={session.user} />
      <div className="mt-5 grid gap-5 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-8">
        <AccountMenu pending={signingOut ? "logout" : busy} onLogout={logout} />
        <div className="min-w-0" inert={signingOut}>
          {error && (
            <p
              role="alert"
              className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
            >
              {error}
            </p>
          )}
          {children}
        </div>
      </div>
    </div>
  );
}
