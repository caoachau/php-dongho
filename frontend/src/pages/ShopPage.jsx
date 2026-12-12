import { Link } from "react-router";
import Icon from "../components/ui/Icon.jsx";
import ProductList from "../components/ProductList.jsx";
import { useCatalogOptions } from "../hooks/useCatalogOptions.js";

export default function ShopPage() {
  const categoryFilter = useCatalogOptions("categories");
  const brandFilter = useCatalogOptions("brands");

  return (
    <>
      <nav aria-label="Vị trí hiện tại" className="store-breadcrumb">
        <Link to="/" className="store-link">
          Trang chủ
        </Link>
        <Icon name="chevronRight" className="size-3" />
        <span aria-current="page">Cửa hàng</span>
      </nav>
      <header className="store-banner px-5 py-6 sm:px-8 sm:py-9">
        <h1 className="store-title text-canvas">Cửa hàng đồng hồ</h1>
      </header>
      <ProductList
        categoryFilter={categoryFilter}
        brandFilter={brandFilter}
        paginated
      />
    </>
  );
}
