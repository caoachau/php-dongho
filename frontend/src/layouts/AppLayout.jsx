import { NavLink, Outlet } from "react-router";

const navigation = [
  { to: "/", label: "Trang chủ" },
  { to: "/member", label: "Thành viên" },
  { to: "/admin", label: "Quản trị" },
];

export default function AppLayout() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-8 sm:py-20">
      <nav aria-label="Điều hướng chính" className="mb-6 flex flex-wrap gap-2">
        {navigation.map(({ to, label }) => (
          <NavLink
            key={to}
            to={to}
            end
            className="rounded-lg px-3 py-2 font-medium text-ink hover:bg-bronze/10 aria-[current=page]:bg-bronze aria-[current=page]:text-white"
          >
            {label}
          </NavLink>
        ))}
      </nav>

      <main>
        <Outlet />
      </main>
    </div>
  );
}
