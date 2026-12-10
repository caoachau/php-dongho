import { Link } from "react-router";
import ProductList from "../components/ProductList.jsx";
import { useCategories } from "../hooks/useCategories.js";

export default function ShopPage() {
  const categoryFilter = useCategories();

  return (
    <>
      <nav
        aria-label="Vị trí hiện tại"
        className="mb-4 flex items-center gap-2 text-sm text-muted"
      >
        <Link to="/" className="store-link">
          Trang chủ
        </Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">Cửa hàng</span>
      </nav>
      <h1 className="store-title">Cửa hàng đồng hồ</h1>
      <ProductList categoryFilter={categoryFilter} paginated />
    </>
  );
}
