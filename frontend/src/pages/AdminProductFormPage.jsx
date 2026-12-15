import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { useMemberSession } from "../components/cart/sessionContext.js";
import Button from "../components/ui/Button.jsx";
import FormField from "../components/ui/FormField.jsx";
import Input from "../components/ui/Input.jsx";
import Select from "../components/ui/Select.jsx";
import { useToast } from "../components/ui/toastContext.js";
import {
  getAdminProduct,
  getAdminProductOptions,
  saveAdminProduct,
} from "../services/adminProducts.js";

const empty = {
  name: "",
  slug: "",
  sku: "",
  category_id: "",
  brand_id: "",
  gender: "",
  movement: "",
  origin: "",
  case_material: "",
  glass_material: "",
  strap_material: "",
  case_size: "",
  water_resistance: "0",
  price: "",
  stock: "0",
  description: "",
};
const nullable = [
  "origin",
  "case_material",
  "glass_material",
  "strap_material",
  "case_size",
  "description",
];

export default function AdminProductFormPage() {
  const { productId } = useParams();
  const navigate = useNavigate();
  const session = useMemberSession();
  const toast = useToast();
  const [form, setForm] = useState(empty);
  const [options, setOptions] = useState({ categories: [], brands: [] });
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [formError, setFormError] = useState("");
  const [errors, setErrors] = useState({});
  const [pending, setPending] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const expire = session.expire;

  useEffect(() => {
    const controller = new AbortController();
    Promise.all([
      getAdminProductOptions(controller.signal),
      productId
        ? getAdminProduct(productId, controller.signal)
        : Promise.resolve(null),
    ])
      .then(([loadedOptions, product]) => {
        if (controller.signal.aborted) return;
        setOptions(loadedOptions);
        if (product)
          setForm(
            Object.fromEntries(
              Object.keys(empty).map((key) => [
                key,
                product[key] == null ? "" : String(product[key]),
              ]),
            ),
          );
        setLoading(false);
      })
      .catch((error) => {
        if (controller.signal.aborted) return;
        if ([401, 419].includes(error.cause?.response?.status)) expire();
        setLoadError(error.message || "Không tải được dữ liệu sản phẩm.");
        setLoading(false);
      });
    return () => controller.abort();
  }, [productId, attempt, expire]);

  function update(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  }
  async function submit(event) {
    event.preventDefault();
    if (pending) return;
    setPending(true);
    setFormError("");
    setErrors({});
    const payload = Object.fromEntries(
      Object.entries(form).map(([key, value]) => [
        key,
        nullable.includes(key) && value.trim() === "" ? null : value,
      ]),
    );
    try {
      await saveAdminProduct(productId, payload);
      toast(productId ? "Đã cập nhật đồng hồ." : "Đã thêm đồng hồ.");
      navigate("/admin/products");
    } catch (error) {
      const response = error.cause?.response;
      if ([401, 419].includes(response?.status)) expire();
      const fieldErrors = response?.data?.errors || {};
      setErrors(fieldErrors);
      setFormError(
        Object.keys(fieldErrors).length
          ? "Vui lòng kiểm tra các trường bên dưới."
          : error.message || "Không thể lưu đồng hồ.",
      );
    } finally {
      setPending(false);
    }
  }
  const field = (name) => ({
    value: form[name],
    onChange: (event) => update(name, event.target.value),
    error: errors[name]?.[0],
  });

  return (
    <div className="space-y-6">
      <nav aria-label="Đường dẫn" className="store-breadcrumb">
        <Link className="hover:underline" to="/admin/products">
          Sản phẩm
        </Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">
          {productId ? "Chỉnh sửa" : "Thêm đồng hồ"}
        </span>
      </nav>
      <div>
        <p className="text-xs font-semibold tracking-[0.15em] text-bronze uppercase">
          Quản lý catalog
        </p>
        <h2 className="mt-2 store-title">
          {productId ? "Chỉnh sửa đồng hồ" : "Thêm đồng hồ"}
        </h2>
        <p className="mt-2 text-muted">
          Nhập thông tin và thông số sản phẩm. Các trường đánh dấu * là bắt
          buộc.
        </p>
      </div>
      {loading ? (
        <p role="status" className="store-panel p-6">
          Đang tải thông tin…
        </p>
      ) : loadError ? (
        <div role="alert" className="store-panel space-y-3 p-6">
          <p className="text-red-800">{loadError}</p>
          <Button
            onClick={() => {
              setLoadError("");
              setLoading(true);
              setAttempt((value) => value + 1);
            }}
          >
            Thử lại
          </Button>
        </div>
      ) : (
        <form onSubmit={submit} className="space-y-6">
          {formError && (
            <p
              role="alert"
              className="rounded-lg bg-red-50 p-4 text-sm text-red-800"
            >
              {formError}
            </p>
          )}
          {errors.status && (
            <p
              role="alert"
              className="rounded-lg bg-red-50 p-4 text-sm text-red-800"
            >
              {errors.status[0]}
            </p>
          )}
          <fieldset disabled={pending} className="space-y-6">
            <section className="store-panel space-y-5 p-5 sm:p-6">
              <div>
                <h3 className="store-panel-title">Thông tin cơ bản</h3>
                <p className="mt-1 text-sm text-muted">
                  Tên, mã và phân loại của đồng hồ.
                </p>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label="Tên đồng hồ *"
                  required
                  maxLength={200}
                  {...field("name")}
                />
                <Input
                  label="SKU *"
                  required
                  maxLength={100}
                  {...field("sku")}
                />
                <Input
                  label="Slug *"
                  required
                  maxLength={220}
                  pattern="[a-z0-9]+(-[a-z0-9]+)*"
                  placeholder="dong-ho-nam"
                  {...field("slug")}
                />
                <Select label="Danh mục *" required {...field("category_id")}>
                  <option value="">Chọn danh mục</option>
                  {options.categories.map((item) => (
                    <option
                      key={item.id}
                      value={item.id}
                      disabled={item.status !== "active"}
                    >
                      {item.name}
                      {item.status !== "active" ? " (đã ẩn)" : ""}
                    </option>
                  ))}
                </Select>
                <Select label="Thương hiệu *" required {...field("brand_id")}>
                  <option value="">Chọn thương hiệu</option>
                  {options.brands.map((item) => (
                    <option
                      key={item.id}
                      value={item.id}
                      disabled={item.status !== "active"}
                    >
                      {item.name}
                      {item.status !== "active" ? " (đã ẩn)" : ""}
                    </option>
                  ))}
                </Select>
                <Select label="Giới tính *" required {...field("gender")}>
                  <option value="">Chọn giới tính</option>
                  <option value="male">Nam</option>
                  <option value="female">Nữ</option>
                  <option value="unisex">Unisex</option>
                </Select>
              </div>
            </section>
            <section className="store-panel space-y-5 p-5 sm:p-6">
              <div>
                <h3 className="store-panel-title">Thông số đồng hồ</h3>
                <p className="mt-1 text-sm text-muted">
                  Các thông số kỹ thuật theo thông tin sản phẩm.
                </p>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <Select label="Bộ máy *" required {...field("movement")}>
                  <option value="">Chọn bộ máy</option>
                  <option value="mechanical">Cơ</option>
                  <option value="automatic">Tự động</option>
                  <option value="quartz">Quartz</option>
                  <option value="digital">Điện tử</option>
                </Select>
                <Input label="Xuất xứ" maxLength={100} {...field("origin")} />
                <Input
                  label="Chất liệu vỏ"
                  maxLength={100}
                  {...field("case_material")}
                />
                <Input
                  label="Chất liệu kính"
                  maxLength={100}
                  {...field("glass_material")}
                />
                <Input
                  label="Chất liệu dây"
                  maxLength={100}
                  {...field("strap_material")}
                />
                <Input
                  label="Kích thước mặt (mm)"
                  type="number"
                  min="0"
                  max="999.99"
                  step="0.01"
                  {...field("case_size")}
                />
                <Input
                  label="Độ chống nước"
                  type="number"
                  min="0"
                  max="65535"
                  step="1"
                  {...field("water_resistance")}
                />
              </div>
              <FormField
                as="textarea"
                label="Mô tả"
                rows={4}
                {...field("description")}
              />
            </section>
            <section className="store-panel space-y-5 p-5 sm:p-6">
              <div>
                <h3 className="store-panel-title">Giá và tồn kho</h3>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label="Giá bán (đ) *"
                  type="number"
                  required
                  min="0.01"
                  max="9999999999999.99"
                  step="0.01"
                  {...field("price")}
                />
                <Input
                  label="Tồn kho"
                  type="number"
                  min="0"
                  max="4294967295"
                  step="1"
                  {...field("stock")}
                />
              </div>
              {!productId && (
                <p className="text-sm text-muted">
                  Đồng hồ mới được lưu ở trạng thái ẩn.
                </p>
              )}
            </section>
            <div className="flex flex-wrap justify-end gap-3">
              <Link to="/admin/products" className="store-secondary">
                Hủy
              </Link>
              <Button type="submit" loading={pending} loadingText="Đang lưu…">
                {productId ? "Lưu thay đổi" : "Thêm đồng hồ"}
              </Button>
            </div>
          </fieldset>
        </form>
      )}
    </div>
  );
}
