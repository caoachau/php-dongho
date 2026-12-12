import ProductList from "../components/ProductList.jsx";
import PageIntro from "../components/PageIntro.jsx";

export default function AdminPage() {
  return (
    <>
      <PageIntro
        title="Quản lý sản phẩm"
        description="Tra cứu sản phẩm, giá và tình trạng tồn kho của cửa hàng."
      />
      <ProductList />
    </>
  );
}
