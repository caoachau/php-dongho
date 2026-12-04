import { Link, NavLink, Route, Routes } from "react-router";
import ProductList from "./components/ProductList.jsx";

const navigation = [
  { to: "/", label: "Trang chủ" },
  { to: "/member", label: "Thành viên" },
  { to: "/admin", label: "Quản trị" },
];

function PageIntro({ title, description, children }) {
  return (
    <section className="rounded-2xl border border-ink/10 bg-white p-6 shadow-sm sm:p-10">
      <h1 className="text-3xl font-bold tracking-tight text-bronze sm:text-4xl">
        {title}
      </h1>
      <p className="mt-3 leading-relaxed">{description}</p>
      {children}
    </section>
  );
}

export default function App() {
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
        <Routes>
          <Route
            index
            element={
              <>
                <PageIntro
                  title="PHP Đồng Hồ"
                  description="Dự án Laravel + React đã được khởi tạo."
                />
                <ProductList />
              </>
            }
          />
          <Route
            path="member"
            element={
              <PageIntro
                title="Khu vực thành viên"
                description="Trang mẫu cho các chức năng tài khoản thành viên."
              />
            }
          />
          <Route
            path="admin"
            element={
              <PageIntro
                title="Khu vực quản trị"
                description="Trang mẫu cho các chức năng quản lý cửa hàng."
              />
            }
          />
          <Route
            path="*"
            element={
              <PageIntro
                title="404 — Không tìm thấy trang"
                description="Đường dẫn bạn vừa mở không tồn tại."
              >
                <Link
                  to="/"
                  className="mt-6 inline-block font-semibold text-bronze underline underline-offset-4"
                >
                  Về trang chủ
                </Link>
              </PageIntro>
            }
          />
        </Routes>
      </main>
    </div>
  );
}
