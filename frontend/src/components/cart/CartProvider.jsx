import { useEffect, useState } from "react";
import { getProductImageUrl } from "../../utils/getProductImageUrl.js";
import { getNonNegativeNumber } from "../../utils/productValues.js";
import { CartContext } from "./cartContext.js";

const storageKey = "php-dongho.cart.v1";

function readCart() {
  try {
    const saved = JSON.parse(window.localStorage.getItem(storageKey));
    if (!Array.isArray(saved)) return [];
    return saved.filter(
      (item) =>
        typeof item?.id === "string" &&
        typeof item.name === "string" &&
        Number.isFinite(item.price) &&
        item.price >= 0 &&
        Number.isSafeInteger(item.stock) &&
        Number.isSafeInteger(item.quantity) &&
        item.quantity > 0 &&
        item.quantity <= item.stock &&
        (item.image === undefined || typeof item.image === "string"),
    );
  } catch {
    return [];
  }
}

export default function CartProvider({ children }) {
  const [items, setItems] = useState(readCart);

  useEffect(() => {
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(items));
    } catch {
      // The cart is still usable for the current session if storage is blocked.
    }
  }, [items]);

  function addItem(product) {
    const stock = getNonNegativeNumber(product.stock);
    const price = getNonNegativeNumber(product.price);
    if (!Number.isSafeInteger(stock) || stock < 1 || price === null) return;

    const id = String(product.id);
    const item = {
      id,
      name: product.name,
      price,
      stock,
      image: getProductImageUrl(product),
    };

    setItems((current) => {
      const existing = current.find((entry) => entry.id === id);
      if (!existing) return [...current, { ...item, quantity: 1 }];
      if (existing.quantity >= stock) return current;
      return current.map((entry) =>
        entry.id === id ? { ...item, quantity: entry.quantity + 1 } : entry,
      );
    });
  }

  function changeQuantity(id, delta) {
    setItems((current) =>
      current.map((item) => {
        if (item.id !== id) return item;
        const quantity = Math.max(
          1,
          Math.min(item.stock, item.quantity + delta),
        );
        return { ...item, quantity };
      }),
    );
  }

  function removeItem(id) {
    setItems((current) => current.filter((item) => item.id !== id));
  }

  const count = items.reduce((total, item) => total + item.quantity, 0);
  const subtotal = items.reduce(
    (total, item) => total + item.quantity * item.price,
    0,
  );

  return (
    <CartContext.Provider
      value={{ items, addItem, changeQuantity, removeItem, count, subtotal }}
    >
      {children}
    </CartContext.Provider>
  );
}
