import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router";
import { useMemberSession } from "../components/cart/sessionContext.js";
import Button from "../components/ui/Button.jsx";
import Confirm from "../components/ui/Confirm.jsx";
import FormField from "../components/ui/FormField.jsx";
import Icon from "../components/ui/Icon.jsx";
import Input from "../components/ui/Input.jsx";
import Select from "../components/ui/Select.jsx";
import { useToast } from "../components/ui/toastContext.js";
import { getAdminBrands, saveAdminBrand } from "../services/adminBrands.js";

const emptyForm = {
  name: "",
  slug: "",
  status: "active",
  logo_path: "",
  removeLogo: false,
};
const statusLabel = (status) =>
  status === "active" ? "Đang hoạt động" : "Đã ẩn";

export default function AdminBrandsPage() {
  const session = useMemberSession();
  const showToast = useToast();
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [pending, setPending] = useState(false);
  const [target, setTarget] = useState(null);

  const handleError = useCallback(
    (error) => {
      const code = error.cause?.response?.status;
      if (code === 401 || code === 419) {
        session.expire();
        return "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.";
      }
      if (code === 403) return "Tài khoản không có quyền quản lý thương hiệu.";
      return error.message || "Không thể kết nối máy chủ. Vui lòng thử lại.";
    },
    [session],
  );

  const load = useCallback(
    async (signal) => {
      setLoading(true);
      setLoadError("");
      try {
        const rows = await getAdminBrands({ signal });
        if (!signal?.aborted) setBrands(rows);
      } catch (error) {
        if (!signal?.aborted) setLoadError(handleError(error));
      } finally {
        if (!signal?.aborted) setLoading(false);
      }
    },
    [handleError],
  );
  useEffect(() => {
    const controller = new AbortController();
    load(controller.signal);
    return () => controller.abort();
  }, [load]);

  const visibleBrands = useMemo(() => {
    const query = search.trim().toLocaleLowerCase("vi-VN");
    return brands.filter(
      (brand) =>
        (status === "all" || brand.status === status) &&
        `${brand.name} ${brand.slug}`
          .toLocaleLowerCase("vi-VN")
          .includes(query),
    );
  }, [brands, search, status]);

  function openForm(brand) {
    setEditing(brand || {});
    setForm(
      brand
        ? {
            ...emptyForm,
            name: brand.name,
            slug: brand.slug,
            status: brand.status,
          }
        : emptyForm,
    );
    setFieldErrors({});
    setFormError("");
  }
  async function save(event) {
    event.preventDefault();
    if (pending) return;
    setPending(true);
    setFieldErrors({});
    setFormError("");
    const payload = {
      name: form.name.trim(),
      slug: form.slug.trim(),
      status: form.status,
    };
    if (form.removeLogo) payload.logo_path = null;
    else if (form.logo_path.trim()) payload.logo_path = form.logo_path.trim();
    try {
      const result = await saveAdminBrand(editing.id, payload);
      setBrands((current) =>
        editing.id
          ? current.map((brand) => (brand.id === editing.id ? result : brand))
          : [...current, result],
      );
      setEditing(null);
      showToast(
        editing.id ? "Đã cập nhật thương hiệu." : "Đã thêm thương hiệu.",
      );
    } catch (error) {
      const fields = error.cause?.response?.data?.errors || {};
      setFieldErrors(fields);
      setFormError(
        Object.keys(fields).length
          ? "Vui lòng kiểm tra các trường bên dưới."
          : handleError(error),
      );
    } finally {
      setPending(false);
    }
  }
  async function changeStatus() {
    if (!target || pending) return;
    setPending(true);
    setFormError("");
    try {
      const result = await saveAdminBrand(target.id, {
        status: target.status === "active" ? "inactive" : "active",
      });
      setBrands((current) =>
        current.map((brand) => (brand.id === target.id ? result : brand)),
      );
      setTarget(null);
      showToast(
        result.status === "active"
          ? "Đã kích hoạt thương hiệu."
          : "Đã ẩn thương hiệu.",
      );
    } catch (error) {
      setFormError(handleError(error));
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
        <span aria-current="page">Thương hiệu</span>
      </nav>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold tracking-[0.15em] text-bronze uppercase">
            Quản lý catalog
          </p>
          <h2 className="mt-2 store-title">Thương hiệu</h2>
          <p className="mt-2 text-muted">
            Theo dõi và cập nhật các thương hiệu trong cửa hàng.
          </p>
        </div>
        <Button onClick={() => openForm(null)}>
          <Icon name="plus" className="size-4" /> Thêm thương hiệu
        </Button>
      </div>
      {editing && (
        <form onSubmit={save} className="store-panel space-y-5 p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-xs font-semibold tracking-wider text-bronze uppercase">
                Thông tin thương hiệu
              </p>
              <h3 className="mt-1 store-panel-title">
                {editing.id ? "Chỉnh sửa thương hiệu" : "Thêm thương hiệu"}
              </h3>
            </div>
            <button
              type="button"
              disabled={pending}
              onClick={() => setEditing(null)}
              aria-label="Đóng form"
              className="store-link"
            >
              <Icon name="close" />
            </button>
          </div>
          {formError && (
            <p
              role="alert"
              className="rounded-lg bg-red-50 p-3 text-sm text-red-800"
            >
              {formError}
            </p>
          )}
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Tên thương hiệu"
              required
              maxLength={100}
              value={form.name}
              disabled={pending}
              error={fieldErrors.name?.[0]}
              onChange={(event) =>
                setForm({ ...form, name: event.target.value })
              }
            />
            <Input
              label="Slug"
              required
              maxLength={150}
              value={form.slug}
              disabled={pending}
              error={fieldErrors.slug?.[0]}
              onChange={(event) =>
                setForm({ ...form, slug: event.target.value })
              }
            />
            <Select
              label="Trạng thái"
              value={form.status}
              disabled={pending}
              error={fieldErrors.status?.[0]}
              onChange={(event) =>
                setForm({ ...form, status: event.target.value })
              }
            >
              <option value="active">Đang hoạt động</option>
              <option value="inactive">Đã ẩn</option>
            </Select>
            <div>
              <FormField
                as="input"
                label="Đường dẫn logo trên Storage (không bắt buộc)"
                maxLength={255}
                value={form.logo_path}
                disabled={pending || form.removeLogo}
                error={fieldErrors.logo_path?.[0]}
                placeholder="brands/logo.webp"
                onChange={(event) =>
                  setForm({ ...form, logo_path: event.target.value })
                }
              />
              <p className="mt-1 text-xs text-muted">
                Đường dẫn tương đối của file đã có trên public Storage; không
                phải tải ảnh lên.
              </p>
              {editing.id && editing.logo_url && (
                <label className="mt-3 flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={form.removeLogo}
                    disabled={pending}
                    onChange={(event) =>
                      setForm({ ...form, removeLogo: event.target.checked })
                    }
                  />{" "}
                  Gỡ logo hiện tại
                </label>
              )}
            </div>
          </div>
          <div className="flex flex-wrap justify-end gap-3">
            <button
              type="button"
              className="store-secondary"
              disabled={pending}
              onClick={() => setEditing(null)}
            >
              Hủy
            </button>
            <Button type="submit" loading={pending} loadingText="Đang lưu…">
              Lưu thương hiệu
            </Button>
          </div>
        </form>
      )}
      <section className="store-panel overflow-hidden">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-ink/10 p-5 sm:p-6">
          <div>
            <h3 className="store-panel-title">Danh sách thương hiệu</h3>
            <p className="mt-1 text-sm text-muted">
              {loading
                ? "Đang tải dữ liệu…"
                : `${visibleBrands.length} thương hiệu hiển thị`}
            </p>
          </div>
          <div className="grid w-full gap-3 sm:w-auto sm:grid-cols-[minmax(220px,1fr)_180px]">
            <input
              aria-label="Tìm thương hiệu"
              className="store-field"
              placeholder="Tìm tên hoặc slug"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
            <select
              aria-label="Lọc trạng thái"
              className="store-field"
              value={status}
              onChange={(event) => setStatus(event.target.value)}
            >
              <option value="all">Tất cả trạng thái</option>
              <option value="active">Đang hoạt động</option>
              <option value="inactive">Đã ẩn</option>
            </select>
          </div>
        </div>
        {loading ? (
          <p role="status" className="p-8 text-center text-muted">
            Đang tải thương hiệu…
          </p>
        ) : loadError ? (
          <div role="alert" className="space-y-3 p-6">
            <p className="text-red-800">{loadError}</p>
            <Button onClick={() => load()}>Thử lại</Button>
          </div>
        ) : visibleBrands.length === 0 ? (
          <p className="p-8 text-center text-muted">
            Không có thương hiệu phù hợp.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] text-left text-sm">
              <thead className="bg-canvas text-xs tracking-wide text-muted uppercase">
                <tr>
                  <th className="px-5 py-4">Thương hiệu</th>
                  <th className="px-5 py-4">Slug</th>
                  <th className="px-5 py-4">Trạng thái</th>
                  <th className="px-5 py-4">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink/10">
                {visibleBrands.map((brand) => (
                  <tr key={brand.id}>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        {brand.logo_url ? (
                          <img
                            src={brand.logo_url}
                            alt=""
                            className="size-11 rounded-lg border border-ink/10 bg-white object-contain p-1"
                          />
                        ) : (
                          <span
                            aria-hidden="true"
                            className="grid size-11 place-items-center rounded-lg bg-stone font-serif text-lg text-forest"
                          >
                            {brand.name?.charAt(0)}
                          </span>
                        )}
                        <span>
                          <strong className="block text-ink">
                            {brand.name}
                          </strong>
                          <span className="text-xs text-muted">
                            #{brand.id}
                          </span>
                        </span>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-muted">{brand.slug}</td>
                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${brand.status === "active" ? "bg-emerald-50 text-emerald-800" : "bg-stone text-muted"}`}
                      >
                        {statusLabel(brand.status)}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex gap-3">
                        <button
                          type="button"
                          className="store-link"
                          onClick={() => openForm(brand)}
                        >
                          Chỉnh sửa
                        </button>
                        <button
                          type="button"
                          className="store-link"
                          onClick={() => {
                            setFormError("");
                            setTarget(brand);
                          }}
                        >
                          {brand.status === "active" ? "Ẩn" : "Kích hoạt"}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
      <Confirm
        open={Boolean(target)}
        title={
          target?.status === "active"
            ? "Ẩn thương hiệu?"
            : "Kích hoạt thương hiệu?"
        }
        description={
          target?.status === "active"
            ? `Ẩn ${target.name} sẽ không xóa sản phẩm liên quan.`
            : `Kích hoạt lại ${target?.name}.`
        }
        onCancel={() => {
          setTarget(null);
          setFormError("");
        }}
        onConfirm={changeStatus}
        pending={pending}
        confirmLabel={
          target?.status === "active" ? "Ẩn thương hiệu" : "Kích hoạt"
        }
      >
        {formError && (
          <p role="alert" className="mt-3 text-sm text-red-800">
            {formError}
          </p>
        )}
      </Confirm>
    </div>
  );
}
