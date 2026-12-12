import apiClient, { getCsrfCookie } from "./apiClient.js";
import { getNonNegativeNumber } from "../utils/productValues.js";

const quotePath = import.meta.env.VITE_CHECKOUT_QUOTE_PATH?.trim();
export const checkoutQuoteEnabled = Boolean(quotePath);

const orderPath = import.meta.env.VITE_CHECKOUT_ORDER_PATH?.trim();
export const checkoutOrderEnabled = Boolean(orderPath);

export async function createCheckoutOrder(payload, requestId) {
  await getCsrfCookie();
  const { data } = await apiClient.post(orderPath, payload, {
    withCredentials: true,
    withXSRFToken: true,
    headers: { "Idempotency-Key": requestId },
  });
  const order = data?.data ?? data;
  if (typeof order?.order_code !== "string" || !order.order_code.trim()) {
    throw new Error("Chưa xác nhận được mã đơn hàng. Vui lòng thử lại.");
  }
  return {
    code: order.order_code.trim(),
    total: getNonNegativeNumber(order.total_amount),
  };
}

export async function getCheckoutQuote(items, { signal } = {}) {
  const { data } = await apiClient.post(
    quotePath,
    { items, payment_method: "cod" },
    {
      signal,
      withCredentials: true,
      withXSRFToken: true,
    },
  );
  const quote = data?.data ?? data;
  const subtotal = getNonNegativeNumber(quote?.subtotal);
  const shippingFee = getNonNegativeNumber(quote?.shipping_fee);
  const total = getNonNegativeNumber(quote?.total_amount);
  if (
    subtotal === null ||
    shippingFee === null ||
    total === null ||
    quote?.payment_method !== "cod" ||
    !Array.isArray(quote.items) ||
    quote.items.length !== items.length
  ) {
    throw new Error("API trả về tóm tắt đơn hàng không hợp lệ.");
  }

  const quantities = new Map(
    items.map(({ product_id, quantity }) => [String(product_id), quantity]),
  );
  const lines = new Map();
  for (const line of quote.items) {
    const id = String(line?.product_id);
    const price = getNonNegativeNumber(line?.unit_price);
    const amount = getNonNegativeNumber(line?.subtotal);
    if (
      !quantities.has(id) ||
      Number(line?.quantity) !== quantities.get(id) ||
      lines.has(id) ||
      price === null ||
      amount === null
    ) {
      throw new Error("API trả về sản phẩm trong đơn không hợp lệ.");
    }
    lines.set(id, { price, amount });
  }

  return { subtotal, shippingFee, total, lines };
}
