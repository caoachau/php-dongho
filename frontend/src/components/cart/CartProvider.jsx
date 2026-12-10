import { useCallback, useEffect, useState } from "react";
import { getProductImageUrl } from "../../utils/getProductImageUrl.js";
import { getProductSlug } from "../../utils/productPaths.js";
import {
  getNonNegativeNumber,
  isSaleDisabled,
} from "../../utils/productValues.js";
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

export default function CartProvider({ children }) {
  const [items, setItems] = useState(readCart);

  useEffect(() => {
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(items));
    } catch {
      // The cart is still usable for the current session if storage is blocked.
    }
  }, [items]);

  function addItem(product, quantity = 1) {
    const stock = getNonNegativeNumber(product.stock);
    const price = getNonNegativeNumber(product.price);
    if (
      !Number.isSafeInteger(stock) ||
      !Number.isSafeInteger(quantity) ||
      quantity < 1 ||
      quantity > stock ||
      price === null ||
      isSaleDisabled(product.status)
    )
      return;

    const id = String(product.id);
    const item = {
      id,
      slug: getProductSlug(product) || undefined,
      name: product.name,
      price,
      stock,
      image: getProductImageUrl(product),
    };

    setItems((current) => {
      const existing = current.find((entry) => entry.id === id);
      if (!existing) return [...current, { ...item, quantity }];
      if (quantity > stock - existing.quantity) return current;
      return current.map((entry) =>
        entry.id === id
          ? {
              ...item,
              slug: item.slug ?? entry.slug,
              quantity: entry.quantity + quantity,
            }
          : entry,
      );
    });
  }

  function changeQuantity(id, delta) {
    if (!Number.isSafeInteger(delta)) return;
    setItems((current) =>
      current.map((item) => {
        if (item.id !== id || (item.stock === 0 && delta >= 0)) return item;
        const quantity = Math.max(
          1,
          Math.min(item.stock || item.quantity, item.quantity + delta),
        );
        return { ...item, quantity };
      }),
    );
  }

  const updateStock = useCallback((id, stock, increase = false) => {
    if (!Number.isSafeInteger(stock) || stock < 0) return;
    setItems((current) =>
      current.map((item) => {
        if (item.id !== id) return item;
        const quantity = stock
          ? Math.min(stock, item.quantity + (increase ? 1 : 0))
          : item.quantity;
        return stock === item.stock && quantity === item.quantity
          ? item
          : { ...item, stock, quantity };
      }),
    );
  }, []);

  function removeItem(id) {
    setItems((current) => current.filter((item) => item.id !== id));
  }

  const count = items.reduce((total, item) => total + item.quantity, 0);
  const subtotal = items.reduce(
    (total, item) =>
      item.stock > 0 ? total + item.quantity * item.price : total,
    0,
  );

  return (
    <CartContext.Provider
      value={{
        items,
        addItem,
        changeQuantity,
        updateStock,
        removeItem,
        count,
        subtotal,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}
