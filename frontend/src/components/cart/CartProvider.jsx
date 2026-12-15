import { useCallback, useEffect, useRef, useState } from "react";
import {
  createCartLine,
  deleteCartLine,
  getMemberCart,
  isExpiredSession,
  mergeMemberCart,
  updateCartLine,
} from "../../services/member.js";
import { getProductImageUrl } from "../../utils/getProductImageUrl.js";
import { getProductSlug } from "../../utils/productPaths.js";
import {
  getNonNegativeNumber,
  isSaleDisabled,
} from "../../utils/productValues.js";
import { CartContext } from "./cartContext.js";
import {
  completeGuestMerge,
  prepareGuestMerge,
  readGuestCart,
  saveGuestCart,
} from "./guestCartStorage.js";
import { useMemberSession } from "./sessionContext.js";

function GuestCart({ children }) {
  const [items, setItems] = useState(readGuestCart);

  useEffect(() => {
    try {
      saveGuestCart(items);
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
      return false;

    const id = String(product.id);
    if (
      quantity >
      stock - (items.find((entry) => entry.id === id)?.quantity ?? 0)
    )
      return false;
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
    return true;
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
    return true;
  }

  return (
    <CartState
      value={{
        scope: "guest",
        status: "ready",
        items,
        addItem,
        changeQuantity,
        updateStock,
        removeItem,
      }}
    >
      {children}
    </CartState>
  );
}

function MemberCart({ children, session }) {
  const { expire } = session;
  const userId = String(session.user.id);
  const [items, setItems] = useState([]);
  const [status, setStatus] = useState("loading");
  const [pending, setPending] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [mergeNotice, setMergeNotice] = useState(null);
  const controllerRef = useRef(null);
  const mutation = useRef(false);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    controllerRef.current = controller;
    async function loadCart() {
      try {
        const guest = prepareGuestMerge(userId);
        if (guest) {
          const merged = await mergeMemberCart(guest, { signal });
          if (signal.aborted) return;
          completeGuestMerge(guest);
          setMergeNotice({ adjustments: merged.adjustments });
        } else {
          setMergeNotice((notice) => (notice?.error ? null : notice));
        }
      } catch (error) {
        if (signal.aborted) return;
        if (isExpiredSession(error)) throw error;
        setMergeNotice({ error: error.message });
      }
      return getMemberCart({ signal });
    }

    loadCart().then(
      (lines) => {
        if (signal.aborted) return;
        setItems(lines);
        setStatus("ready");
      },
      (error) => {
        if (signal.aborted) return;
        if (isExpiredSession(error)) expire();
        else setStatus("error");
      },
    );
    return () => controller.abort();
  }, [attempt, expire, userId]);

  function retry() {
    setStatus("loading");
    setAttempt((current) => current + 1);
  }

  async function mutate(write) {
    const signal = controllerRef.current?.signal;
    if (status !== "ready" || !signal || signal.aborted || mutation.current)
      return false;
    mutation.current = true;
    setPending(true);
    try {
      await write(signal);
      const lines = await getMemberCart({ signal });
      if (signal.aborted) return false;
      setItems(lines);
      return true;
    } catch (error) {
      if (!signal.aborted) {
        if (isExpiredSession(error)) expire();
        else setStatus("error");
      }
      return false;
    } finally {
      mutation.current = false;
      if (!signal.aborted) setPending(false);
    }
  }

  function addItem(product, quantity = 1) {
    const line = items.find((item) => item.id === String(product.id));
    const stock = getNonNegativeNumber(product.stock);
    const next = (line?.quantity ?? 0) + quantity;
    if (
      !Number.isSafeInteger(quantity) ||
      quantity < 1 ||
      !Number.isSafeInteger(stock) ||
      next > stock ||
      isSaleDisabled(product.status)
    )
      return false;
    return mutate((signal) =>
      line
        ? updateCartLine(line.lineId, next, signal)
        : createCartLine(product.id, quantity, signal),
    );
  }

  function changeQuantity(id, delta) {
    const line = items.find((item) => item.id === id);
    if (!line || !Number.isSafeInteger(delta)) return false;
    const next = line.quantity + delta;
    if (next < 1 || (delta > 0 && next > line.stock)) return false;
    return mutate((signal) => updateCartLine(line.lineId, next, signal));
  }

  function removeItem(id) {
    const line = items.find((item) => item.id === id);
    return line
      ? mutate((signal) => deleteCartLine(line.lineId, signal))
      : false;
  }

  return (
    <CartState
      value={{
        scope: `member:${session.user.id}`,
        mode: "member",
        status,
        pending,
        retry,
        mergeNotice,
        items,
        addItem,
        changeQuantity,
        removeItem,
      }}
    >
      {children}
    </CartState>
  );
}

function CartState({ value, children }) {
  const { items } = value;

  const count = items.reduce((total, item) => total + item.quantity, 0);
  const subtotal = items.reduce(
    (total, item) =>
      item.stock > 0 ? total + item.quantity * item.price : total,
    0,
  );

  return (
    <CartContext.Provider value={{ ...value, count, subtotal }}>
      {children}
    </CartContext.Provider>
  );
}

export default function CartProvider({ children }) {
  const session = useMemberSession();
  if (session.status === "member")
    return (
      <MemberCart key={session.user.id} session={session}>
        {children}
      </MemberCart>
    );
  if (session.status === "guest") return <GuestCart>{children}</GuestCart>;
  const status = session.status === "checking" ? "loading" : "error";
  return (
    <CartState value={{ status, items: [], retry: session.retry }}>
      {children}
    </CartState>
  );
}
