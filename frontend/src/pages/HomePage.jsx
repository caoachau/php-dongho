import PageIntro from "../components/PageIntro.jsx";
import ProductList from "../components/ProductList.jsx";

export default function HomePage() {
  return (
    <>
      <PageIntro
        title="PHP Đồng Hồ"
        description="Dự án Laravel + React đã được khởi tạo."
      />
      <ProductList />
    </>
  );
}
