const storageKey = "php-dongho.cart.v1";
const mergeKey = "php-dongho.cart.merge.v1";

export function readGuestCart() {
  try {
    const saved = JSON.parse(window.localStorage.getItem(storageKey));
    if (!Array.isArray(saved)) return [];
    return saved.filter(
      (item) =>
        typeof item?.id === "string" &&
        item.id.trim() &&
        typeof item.name === "string" &&
        Number.isFinite(item.price) &&
        item.price >= 0 &&
        Number.isSafeInteger(item.stock) &&
        item.stock >= 0 &&
        Number.isSafeInteger(item.quantity) &&
        item.quantity > 0 &&
        (item.stock === 0 || item.quantity <= item.stock) &&
        (item.image === undefined || typeof item.image === "string"),
    );
  } catch {
    return [];
  }
}

export function saveGuestCart(items) {
  window.localStorage.setItem(storageKey, JSON.stringify(items));
}

export function prepareGuestMerge(userId) {
  let stored;
  try {
    stored = window.localStorage.getItem(mergeKey);
  } catch {
    return null;
  }
  if (stored) {
    const pending = JSON.parse(stored);
    if (pending.userId !== userId) {
      throw new Error("Giỏ khách đang chờ xác nhận gộp từ tài khoản trước đó.");
    }
    return pending;
  }

  const items = new Map();
  for (const { id, name, quantity } of readGuestCart()) {
    items.set(id, {
      product_id: id,
      name,
      quantity: Math.min(
        Number.MAX_SAFE_INTEGER,
        (items.get(id)?.quantity ?? 0) + quantity,
      ),
    });
  }
  if (!items.size) return null;

  const requestId = Array.from(
    crypto.getRandomValues(new Uint8Array(16)),
    (byte) => byte.toString(16).padStart(2, "0"),
  ).join("");
  const pending = { userId, requestId, items: [...items.values()] };
  window.localStorage.setItem(mergeKey, JSON.stringify(pending));
  return pending;
}

export function completeGuestMerge(pending) {
  const current = JSON.parse(window.localStorage.getItem(mergeKey));
  if (current?.requestId !== pending.requestId) return;
  const quantities = new Map(
    pending.items.map(({ product_id, quantity }) => [product_id, quantity]),
  );
  const remaining = [];
  for (const item of readGuestCart()) {
    const removed = Math.min(item.quantity, quantities.get(item.id) ?? 0);
    quantities.set(item.id, (quantities.get(item.id) ?? 0) - removed);
    if (item.quantity > removed)
      remaining.push({ ...item, quantity: item.quantity - removed });
  }
  saveGuestCart(remaining);
  window.localStorage.removeItem(mergeKey);
}
