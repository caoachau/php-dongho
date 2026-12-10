import ProductList from "../components/ProductList.jsx";

export default function AdminPage() {
  return (
    <>
      <h1 className="store-title">Quản lý sản phẩm</h1>
      <p className="mt-2 max-w-xl leading-relaxed text-muted">
        Tra cứu sản phẩm, giá và tình trạng tồn kho của cửa hàng.
      </p>
      <ProductList />
    </>
  );
}
