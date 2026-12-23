import AdminApp from "./AdminApp.jsx";

export default function App() {
  if (
    window.location.pathname === "/admin" ||
    window.location.pathname.startsWith("/admin/")
  ) {
    return <AdminApp />;
  }
  return (
    <main>
      <h1>PHP Đồng Hồ</h1>
      <p>Dự án Laravel + React đã được khởi tạo.</p>
    </main>
  );
}
