import { useEffect } from "react";
import { Outlet, useLocation } from "react-router";
import CartProvider from "../components/cart/CartProvider.jsx";
import MemberSessionProvider from "../components/cart/MemberSessionProvider.jsx";
import ToastProvider from "../components/ui/ToastProvider.jsx";
import SiteFooter from "./SiteFooter.jsx";
import SiteHeader from "./SiteHeader.jsx";

export default function AppLayout() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (!window.location.hash) window.scrollTo(0, 0);
  }, [pathname]);

  useEffect(() => {
    if (hash && hash !== "#products")
      document.getElementById(hash.slice(1))?.scrollIntoView();
  }, [pathname, hash]);

  return (
    <MemberSessionProvider>
      <CartProvider>
        <ToastProvider>
          <div className="flex min-h-dvh flex-col max-md:has-[#product-purchase-actions]:pb-[calc(4rem+env(safe-area-inset-bottom))] max-lg:has-[#cart-summary-panel]:pb-[calc(5rem+env(safe-area-inset-bottom))]">
            <a
              href="#main-content"
              className="sr-only rounded-lg bg-white px-4 py-3 font-semibold focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50"
            >
              Đến nội dung chính
            </a>
            <SiteHeader />
            <main
              id="main-content"
              tabIndex={-1}
              className="store-container flex-1 py-6 sm:py-9 lg:py-10"
            >
              <Outlet />
            </main>
            <SiteFooter />
          </div>
        </ToastProvider>
      </CartProvider>
    </MemberSessionProvider>
  );
}
