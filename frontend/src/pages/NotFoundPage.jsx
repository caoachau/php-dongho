import { Link } from "react-router";
import PageIntro from "../components/PageIntro.jsx";

export default function NotFoundPage() {
  return (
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
  );
}
