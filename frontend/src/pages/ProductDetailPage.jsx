import { Link, useParams } from "react-router";
import ProductCard from "../components/ProductCard.jsx";
import Button from "../components/ui/Button.jsx";
import { useProducts } from "../hooks/useProducts.js";

export default function ProductDetailPage() {
  const { productId } = useParams();
  const { result, retry } = useProducts();
  const product = result.products?.find(
    (item) => String(item.id) === productId,
  );

  return (
    <>
      <Link
        to="/"
        className="mb-4 inline-flex min-h-11 items-center rounded-lg font-medium text-bronze underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bronze"
      >
        Về trang chủ
      </Link>

      {result.status === "loading" && <p role="status">Đang tải sản phẩm…</p>}
      {result.status === "error" && (
        <>
          <p role="alert" className="text-red-800">
            {result.message}
          </p>
          <Button className="mt-4" onClick={retry} error>
            Thử lại
          </Button>
        </>
      )}
      {result.status === "success" &&
        (product ? (
          <div className="max-w-md">
            <ProductCard product={product} heading="h1" />
          </div>
        ) : (
          <h1 className="text-xl font-semibold text-bronze">
            Không tìm thấy sản phẩm.
          </h1>
        ))}
    </>
  );
}
