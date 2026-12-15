import apiClient, { getCsrfCookie } from "./apiClient.js";
import { getNonNegativeNumber } from "../utils/productValues.js";

const lookupPath = import.meta.env.VITE_GUEST_ORDER_LOOKUP_PATH?.trim();
export const guestOrderLookupEnabled = Boolean(lookupPath);
const cancelPath = import.meta.env.VITE_GUEST_ORDER_CANCEL_PATH?.trim();
export const guestOrderCancelEnabled = Boolean(cancelPath);

const memberOrdersPath = "/me/orders";

function isOrder(order) {
  return (
    typeof order?.order_code === "string" &&
    order.order_code.trim() &&
    typeof order.status === "string" &&
    getNonNegativeNumber(order.total_amount) !== null
  );
}

export async function getMemberOrders({ page, status, signal }) {
  const { data } = await apiClient.get(memberOrdersPath, {
    params: { page, status: status || undefined },
    signal,
    withCredentials: true,
  });
  if (
    !Array.isArray(data?.data) ||
    !data.data.every(isOrder) ||
    !Number.isSafeInteger(data.meta?.current_page) ||
    data.meta.current_page < 1 ||
    !Number.isSafeInteger(data.meta?.last_page) ||
    data.meta.last_page < 1
  ) {
    throw new Error("API trả về danh sách đơn hàng không hợp lệ.");
  }
  return {
    orders: data.data,
    pagination: {
      currentPage: data.meta.current_page,
      lastPage: data.meta.last_page,
    },
  };
}

export async function getMemberOrder(orderCode, { signal }) {
  const { data } = await apiClient.get(
    `${memberOrdersPath}/${encodeURIComponent(orderCode)}`,
    { signal, withCredentials: true },
  );
  const order = data?.data;
  if (!isOrder(order) || !Array.isArray(order.items)) {
    throw new Error("API trả về chi tiết đơn hàng không hợp lệ.");
  }
  return order;
}

export async function lookupGuestOrder(orderCode, contact, { signal } = {}) {
  await getCsrfCookie({ signal });
  try {
    const { data } = await apiClient.post(
      lookupPath,
      { order_code: orderCode, ...contact },
      { signal, withCredentials: true, withXSRFToken: true },
    );
    const order = data?.data ?? data;
    if (
      typeof order?.order_code !== "string" ||
      order.order_code.trim().toUpperCase() !== orderCode.toUpperCase() ||
      typeof order.status !== "string" ||
      !order.status.trim()
    ) {
      throw new Error("API trả về thông tin đơn hàng không hợp lệ.");
    }
    return {
      code: order.order_code.trim(),
      status: order.status,
      total: getNonNegativeNumber(order.total_amount),
      canCancel:
        order.status === "pending" &&
        (order.can_cancel == null || order.can_cancel === true),
    };
  } catch (error) {
    if ([403, 404].includes(error.cause?.response?.status)) return null;
    throw error;
  }
}

export async function cancelGuestOrder(
  orderCode,
  contact,
  reason,
  { signal } = {},
) {
  await getCsrfCookie({ signal });
  const response = await apiClient.post(
    cancelPath,
    { order_code: orderCode, ...contact, ...(reason ? { reason } : {}) },
    { signal, withCredentials: true, withXSRFToken: true },
  );
  if (response.status === 204) return;
  const order = response.data?.data ?? response.data;
  if (
    typeof order?.order_code !== "string" ||
    order.order_code.trim().toUpperCase() !== orderCode.toUpperCase() ||
    order.status !== "cancelled"
  ) {
    throw new Error("Chưa xác nhận được trạng thái hủy đơn hàng.");
  }
}
