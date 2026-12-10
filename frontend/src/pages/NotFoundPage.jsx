import { Link } from "react-router";
import Icon from "../components/ui/Icon.jsx";

export default function NotFoundPage() {
  return (
    <section className="mx-auto max-w-xl rounded-2xl border border-ink/10 bg-white p-6 text-center sm:p-10">
      <h1 className="store-title">Không tìm thấy trang</h1>
      <p className="mt-3 text-muted">Đường dẫn này không còn khả dụng.</p>
      <Link to="/" className="store-primary mt-6">
        <Icon name="back" className="size-4" /> Về trang chủ
      </Link>
    </section>
  );
}
