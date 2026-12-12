import apiClient, { getCsrfCookie } from "./apiClient.js";
import { getProductImageUrl } from "../utils/getProductImageUrl.js";
import { getProductSlug } from "../utils/productPaths.js";
import {
  getNonNegativeNumber,
  isSaleDisabled,
} from "../utils/productValues.js";

export const memberApiEnabled =
  import.meta.env.VITE_MEMBER_API_ENABLED === "true";

const credentials = { withCredentials: true, withXSRFToken: true };

export function isExpiredSession(error) {
  return [401, 419].includes(error?.cause?.response?.status);
}

function readMember(data) {
  const user = data?.data ?? data;
  if (!isId(user?.id)) throw new Error("API trả về tài khoản không hợp lệ.");
  return user;
}

export async function getMember({ signal } = {}) {
  try {
    const { data } = await apiClient.get("/me", { ...credentials, signal });
    return readMember(data);
  } catch (error) {
    if (isExpiredSession(error)) return null;
    throw error;
  }
}

export async function updateMemberProfile(details) {
  await getCsrfCookie();
  const { data } = await apiClient.patch("/me", details, credentials);
  const user = readMember(data);
  if (Object.keys(details).some((field) => user[field] !== details[field])) {
    throw new Error("Chưa xác nhận được hồ sơ đã lưu. Vui lòng thử lại.");
  }
  return user;
}

export async function signIn(form) {
  await getCsrfCookie();
  await apiClient.post("/login", form, credentials);
  const user = await getMember();
  if (!user) throw new Error("Không xác nhận được phiên đăng nhập.");
  return user;
}

export async function signOut() {
  try {
    await apiClient.post("/logout", null, credentials);
  } catch (error) {
    if (error.cause?.response?.status !== 419) throw error;
    await getCsrfCookie();
    await apiClient.post("/logout", null, credentials);
  }
}

export async function registerMember(form) {
  await getCsrfCookie();
  const response = await apiClient.post("/register", form, credentials);
  if (response.headers["content-type"]?.includes("text/html")) {
    throw new Error("Máy chủ chưa trả về kết quả đăng ký hợp lệ.");
  }
}

function isId(value) {
  return (
    (typeof value === "string" && value.trim()) ||
    (Number.isSafeInteger(value) && value > 0)
  );
}

export async function getMemberCart({ signal } = {}) {
  const { data } = await apiClient.get("/cart", { ...credentials, signal });
  return normalizeCart((data?.data ?? data)?.items);
}

function normalizeCart(lines) {
  if (!Array.isArray(lines))
    throw new Error("API trả về giỏ hàng không hợp lệ.");
  const products = new Set();
  return lines.map((line) => {
    const product = line?.product;
    const price = getNonNegativeNumber(product?.price);
    const stock = isSaleDisabled(product?.status)
      ? 0
      : getNonNegativeNumber(product?.stock);
    const quantity = getNonNegativeNumber(line?.quantity);
    if (
      !isId(line?.id) ||
      !isId(product?.id) ||
      typeof product.name !== "string" ||
      price === null ||
      !Number.isSafeInteger(stock) ||
      !Number.isSafeInteger(quantity) ||
      quantity < 1 ||
      products.has(String(product.id))
    ) {
      throw new Error("API trả về sản phẩm trong giỏ không hợp lệ.");
    }
    products.add(String(product.id));
    return {
      id: String(product.id),
      lineId: line.id,
      slug: getProductSlug(product),
      name: product.name,
      price,
      stock,
      quantity,
      image: getProductImageUrl(product),
    };
  });
}

export async function mergeMemberCart(pending, { signal } = {}) {
  const { data } = await apiClient.post(
    "/cart/merge",
    {
      items: pending.items.map(({ product_id, quantity }) => ({
        product_id,
        quantity,
      })),
    },
    {
      ...credentials,
      signal,
      headers: { "Idempotency-Key": pending.requestId },
    },
  );
  const result = data?.data ?? data;
  const items = normalizeCart(result?.items);
  if (!Array.isArray(result.adjustments))
    throw new Error("API thiếu thông tin điều chỉnh khi gộp giỏ.");
  const names = new Map(
    pending.items.map((item) => [item.product_id, item.name]),
  );
  const quantities = new Map(
    items.map(({ id, quantity, name }) => [id, { quantity, name }]),
  );
  const adjustedIds = new Set();
  const adjustments = result.adjustments.map((row) => {
    const id = String(row?.product_id);
    const requested = getNonNegativeNumber(row?.requested_quantity);
    const final = getNonNegativeNumber(row?.final_quantity);
    if (
      !isId(row?.product_id) ||
      adjustedIds.has(id) ||
      !Number.isSafeInteger(requested) ||
      !Number.isSafeInteger(final) ||
      requested <= final ||
      (quantities.get(id)?.quantity ?? 0) !== final
    ) {
      throw new Error("API trả về số lượng gộp giỏ không hợp lệ.");
    }
    adjustedIds.add(id);
    return {
      id,
      name: quantities.get(id)?.name ?? names.get(id) ?? `Sản phẩm ${id}`,
      requested,
      final,
    };
  });
  return { adjustments };
}

export function createCartLine(productId, quantity, signal) {
  return apiClient.post(
    "/cart/items",
    { product_id: productId, quantity },
    { ...credentials, signal },
  );
}

export function updateCartLine(lineId, quantity, signal) {
  return apiClient.patch(
    `/cart/items/${encodeURIComponent(lineId)}`,
    { quantity },
    { ...credentials, signal },
  );
}

export function deleteCartLine(lineId, signal) {
  return apiClient.delete(`/cart/items/${encodeURIComponent(lineId)}`, {
    ...credentials,
    signal,
  });
}
