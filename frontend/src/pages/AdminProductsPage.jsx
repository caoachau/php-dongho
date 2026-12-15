import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router";
import { useMemberSession } from "../components/cart/sessionContext.js";
import Button from "../components/ui/Button.jsx";
import Confirm from "../components/ui/Confirm.jsx";
import { useToast } from "../components/ui/toastContext.js";
import {
  getAdminProducts,
  getAdminProductOptions,
  getAdminProduct,
  setAdminProductStatus,
} from "../services/adminProducts.js";
import { getProductImageUrl } from "../utils/getProductImageUrl.js";

const initialFilters = {
  search: "",
  category_id: "",
  brand_id: "",
  gender: "",
  status: "",
  min_price: "",
  max_price: "",
  sort: "",
};
const labels = {
  active: "Đang bán",
  inactive: "Đã ẩn",
  discontinued: "Ngừng kinh doanh",
};
const money = (value) =>
  new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(
    Number(value),
  );

export default function AdminProductsPage() {
  const session = useMemberSession();
  const toast = useToast();
  const [filters, setFilters] = useState(initialFilters);
  const [page, setPage] = useState(1);
  const [revision, setRevision] = useState(0);
  const [result, setResult] = useState({ data: [], meta: {} });
  const [options, setOptions] = useState({ categories: [], brands: [] });
  const [error, setError] = useState("");
  const [optionError, setOptionError] = useState("");
  const [loading, setLoading] = useState(true);
  const [target, setTarget] = useState(null);
  const [pending, setPending] = useState(false);
  const [actionError, setActionError] = useState("");
  const [detail, setDetail] = useState(null);
  const [detailError, setDetailError] = useState("");

  const handleError = useCallback(
    (err) => {
      const status = err.cause?.response?.status;
      if (status === 401 || status === 419) {
        session.expire();
        return "Phiên đăng nhập đã hết hạn.";
      }
      if (status === 403) return "Tài khoản không có quyền quản lý sản phẩm.";
      const errors = err.cause?.response?.data?.errors;
      return (
        (errors && Object.values(errors).flat().join(" ")) ||
        err.message ||
        "Không thể kết nối máy chủ."
      );
    },
    [session],
  );

  useEffect(() => {
    const controller = new AbortController();
    getAdminProductOptions(controller.signal)
      .then(setOptions)
      .catch((err) => {
        if (!controller.signal.aborted) setOptionError(handleError(err));
      });
    return () => controller.abort();
  }, [handleError]);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError("");
    const params = Object.fromEntries(
      Object.entries({ ...filters, page }).filter(([, value]) => value !== ""),
    );
    getAdminProducts(params, controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) setResult(data);
      })
      .catch((err) => {
        if (!controller.signal.aborted) setError(handleError(err));
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [filters, page, revision, handleError]);

  function changeFilter(name, value) {
    setPage(1);
    setFilters((current) => ({ ...current, [name]: value }));
  }
  async function showDetail(product) {
    setDetail({ loading: true, name: product.name });
    setDetailError("");
    try {
      setDetail(await getAdminProduct(product.id));
    } catch (err) {
      setDetailError(handleError(err));
    }
  }
  async function changeStatus() {
    if (!target || pending) return;
    setPending(true);
    setActionError("");
    try {
      await setAdminProductStatus(
        target.id,
        target.status === "active" ? "inactive" : "active",
      );
      setTarget(null);
      toast("Đã cập nhật trạng thái sản phẩm.");
      setRevision((value) => value + 1);
    } catch (err) {
      setActionError(handleError(err));
    } finally {
      setPending(false);
    }
  }
  return (
    <div className="space-y-6">
      <nav aria-label="Đường dẫn" className="store-breadcrumb">
        <Link to="/admin" className="hover:underline">
          Quản trị
        </Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">Sản phẩm</span>
      </nav>
      <div>
        <p className="text-xs font-semibold tracking-[0.15em] text-bronze uppercase">
          Quản lý catalog
        </p>
        <h2 className="mt-2 store-title">Sản phẩm</h2>
        <p className="mt-2 text-muted">Theo dõi sản phẩm trong cửa hàng.</p>
        <Link
          to="/admin/products/new"
          className="store-secondary mt-4 inline-flex"
        >
          Thêm đồng hồ
        </Link>
      </div>
      <section
        className="store-panel space-y-4 p-5 sm:p-6"
        aria-label="Bộ lọc sản phẩm"
      >
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <input
            className="store-field"
            aria-label="Tìm theo tên hoặc SKU"
            placeholder="Tìm tên hoặc SKU"
            value={filters.search}
            onChange={(e) => changeFilter("search", e.target.value)}
          />
          <select
            className="store-field"
            aria-label="Danh mục"
            value={filters.category_id}
            onChange={(e) => changeFilter("category_id", e.target.value)}
          >
            <option value="">Tất cả danh mục</option>
            {options.categories.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
          <select
            className="store-field"
            aria-label="Thương hiệu"
            value={filters.brand_id}
            onChange={(e) => changeFilter("brand_id", e.target.value)}
          >
            <option value="">Tất cả thương hiệu</option>
            {options.brands.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
          <select
            className="store-field"
            aria-label="Giới tính"
            value={filters.gender}
            onChange={(e) => changeFilter("gender", e.target.value)}
          >
            <option value="">Tất cả giới tính</option>
            <option value="male">Nam</option>
            <option value="female">Nữ</option>
            <option value="unisex">Unisex</option>
          </select>
          <select
            className="store-field"
            aria-label="Trạng thái"
            value={filters.status}
            onChange={(e) => changeFilter("status", e.target.value)}
          >
            <option value="">Tất cả trạng thái</option>
            {Object.entries(labels).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
          <input
            className="store-field"
            type="number"
            min="0"
            aria-label="Giá từ"
            placeholder="Giá từ"
            value={filters.min_price}
            onChange={(e) => changeFilter("min_price", e.target.value)}
          />
          <input
            className="store-field"
            type="number"
            min="0"
            aria-label="Giá đến"
            placeholder="Giá đến"
            value={filters.max_price}
            onChange={(e) => changeFilter("max_price", e.target.value)}
          />
          <select
            className="store-field"
            aria-label="Sắp xếp"
            value={filters.sort}
            onChange={(e) => changeFilter("sort", e.target.value)}
          >
            <option value="">Mặc định</option>
            <option value="newest">Mới nhất</option>
            <option value="oldest">Cũ nhất</option>
            <option value="price_asc">Giá tăng dần</option>
            <option value="price_desc">Giá giảm dần</option>
          </select>
        </div>
        {optionError && (
          <p role="alert" className="text-sm text-red-800">
            Không tải được danh mục và thương hiệu: {optionError}
          </p>
        )}
        <button
          type="button"
          className="store-link"
          onClick={() => {
            setFilters(initialFilters);
            setPage(1);
          }}
        >
          Xóa bộ lọc
        </button>
      </section>
      <section className="store-panel overflow-hidden">
        <div className="border-b border-ink/10 p-5">
          <h3 className="store-panel-title">Danh sách sản phẩm</h3>
          <p className="mt-1 text-sm text-muted">
            {loading ? "Đang tải…" : `${result.meta.total ?? 0} sản phẩm`}
          </p>
        </div>
        {error ? (
          <div role="alert" className="space-y-3 p-6">
            <p className="text-red-800">{error}</p>
            <Button onClick={() => setRevision((value) => value + 1)}>
              Thử lại
            </Button>
          </div>
        ) : loading ? (
          <p role="status" className="p-8 text-center text-muted">
            Đang tải sản phẩm…
          </p>
        ) : !result.data.length ? (
          <p className="p-8 text-center text-muted">
            Không có sản phẩm phù hợp.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[950px] text-left text-sm">
              <thead className="bg-canvas text-xs tracking-wide text-muted uppercase">
                <tr>
                  {[
                    "Sản phẩm",
                    "SKU",
                    "Danh mục",
                    "Thương hiệu",
                    "Giá",
                    "Tồn kho",
                    "Trạng thái",
                    "Thao tác",
                  ].map((label) => (
                    <th key={label} className="px-4 py-4">
                      {label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-ink/10">
                {result.data.map((product) => (
                  <tr key={product.id}>
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-3">
                        {getProductImageUrl(product) ? (
                          <img
                            src={getProductImageUrl(product)}
                            alt=""
                            className="size-12 rounded-lg border border-ink/10 object-cover"
                          />
                        ) : (
                          <span className="grid size-12 place-items-center rounded-lg bg-stone text-xs text-muted">
                            Không ảnh
                          </span>
                        )}
                        <strong>{product.name}</strong>
                      </div>
                    </td>
                    <td className="px-4 py-4">{product.sku}</td>
                    <td className="px-4 py-4">
                      {product.category?.name ?? "—"}
                    </td>
                    <td className="px-4 py-4">{product.brand?.name ?? "—"}</td>
                    <td className="px-4 py-4 whitespace-nowrap">
                      {money(product.price)}
                    </td>
                    <td className="px-4 py-4">{product.stock}</td>
                    <td className="px-4 py-4">
                      {labels[product.status] ?? product.status}
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex gap-3">
                        <Link
                          to={`/admin/products/${product.id}/edit`}
                          className="store-link"
                        >
                          Chỉnh sửa
                        </Link>
                        <button
                          type="button"
                          className="store-link"
                          onClick={() => showDetail(product)}
                        >
                          Chi tiết
                        </button>
                        <button
                          type="button"
                          className="store-link"
                          onClick={() => {
                            setActionError("");
                            setTarget(product);
                          }}
                        >
                          {product.status === "active" ? "Ẩn" : "Kích hoạt"}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {!loading && !error && result.meta.last_page > 1 && (
          <div className="flex items-center justify-between gap-3 border-t border-ink/10 p-5">
            <button
              className="store-secondary"
              disabled={page <= 1}
              onClick={() => setPage((value) => value - 1)}
            >
              Trang trước
            </button>
            <span>
              Trang {result.meta.current_page} / {result.meta.last_page}
            </span>
            <button
              className="store-secondary"
              disabled={page >= result.meta.last_page}
              onClick={() => setPage((value) => value + 1)}
            >
              Trang sau
            </button>
          </div>
        )}
      </section>
      {detail && (
        <section
          className="store-panel space-y-3 p-5"
          aria-label="Chi tiết sản phẩm"
        >
          <div className="flex items-center justify-between">
            <h3 className="store-panel-title">Chi tiết sản phẩm</h3>
            <button className="store-link" onClick={() => setDetail(null)}>
              Đóng
            </button>
          </div>
          {detailError ? (
            <p role="alert" className="text-red-800">
              {detailError}
            </p>
          ) : detail.loading ? (
            <p role="status">Đang tải…</p>
          ) : (
            <dl className="grid gap-2 sm:grid-cols-2">
              <div>
                <dt className="text-muted">Tên</dt>
                <dd>{detail.name}</dd>
              </div>
              <div>
                <dt className="text-muted">SKU</dt>
                <dd>{detail.sku}</dd>
              </div>
              <div>
                <dt className="text-muted">Danh mục</dt>
                <dd>{detail.category?.name ?? "—"}</dd>
              </div>
              <div>
                <dt className="text-muted">Thương hiệu</dt>
                <dd>{detail.brand?.name ?? "—"}</dd>
              </div>
              <div>
                <dt className="text-muted">Giá</dt>
                <dd>{money(detail.price)}</dd>
              </div>
              <div>
                <dt className="text-muted">Tồn kho</dt>
                <dd>{detail.stock}</dd>
              </div>
              <div>
                <dt className="text-muted">Trạng thái</dt>
                <dd>{labels[detail.status] ?? detail.status}</dd>
              </div>
              <div>
                <dt className="text-muted">Mô tả</dt>
                <dd>{detail.description || "—"}</dd>
              </div>
            </dl>
          )}
        </section>
      )}
      <Confirm
        open={Boolean(target)}
        title={
          target?.status === "active" ? "Ẩn sản phẩm?" : "Kích hoạt sản phẩm?"
        }
        description={
          target ? `Xác nhận thay đổi trạng thái của ${target.name}.` : ""
        }
        onCancel={() => setTarget(null)}
        onConfirm={changeStatus}
        pending={pending}
        confirmLabel={target?.status === "active" ? "Ẩn sản phẩm" : "Kích hoạt"}
      >
        {actionError && (
          <p role="alert" className="mt-3 text-sm text-red-800">
            {actionError}
          </p>
        )}
      </Confirm>
    </div>
  );
}
