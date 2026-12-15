import { useCallback, useEffect, useState } from "react";
import { ToastContext } from "./toastContext.js";

export default function ToastProvider({ children }) {
  const [toast, setToast] = useState(null);
  const error = toast?.tone === "error";

  useEffect(() => {
    if (!toast || error) return;

    const timeout = window.setTimeout(() => {
      setToast((current) => (current === toast ? null : current));
    }, 5000);
    return () => window.clearTimeout(timeout);
  }, [toast, error]);

  const showToast = useCallback((message, { tone = "success" } = {}) => {
    setToast({ message, tone });
  }, []);

  const colors = error
    ? "border-red-200 bg-red-50 text-red-900"
    : "border-emerald-200 bg-emerald-50 text-emerald-900";

  return (
    <ToastContext.Provider value={showToast}>
      {children}
      <div className="pointer-events-none fixed inset-x-4 top-4 z-50 flex justify-end sm:inset-x-8 md:top-auto md:bottom-8">
        <div
          className={`w-full max-w-sm items-center gap-3 rounded-xl border p-3 shadow-md ${toast ? `pointer-events-auto flex ${colors}` : "sr-only"}`}
        >
          <div className="min-w-0 flex-1 text-sm font-medium wrap-anywhere">
            <p role="status" aria-atomic="true">
              {!error && toast?.message}
            </p>
            <p role="alert" aria-atomic="true">
              {error && toast.message}
            </p>
          </div>
          {toast && (
            <button
              type="button"
              onClick={() => setToast(null)}
              aria-label="Đóng thông báo"
              className="min-h-11 shrink-0 rounded-lg px-2 text-sm font-semibold underline underline-offset-4 hover:bg-ink/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bronze"
            >
              Đóng
            </button>
          )}
        </div>
      </div>
    </ToastContext.Provider>
  );
}
