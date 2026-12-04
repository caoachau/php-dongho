import PageIntro from "../components/PageIntro.jsx";
import ProductList from "../components/ProductList.jsx";

export default function AdminPage() {
  return (
    <>
      <PageIntro
        title="Khu vực quản trị"
        description="Trang mẫu cho các chức năng quản lý cửa hàng."
      />
      <ProductList />
    </>
  );
}
