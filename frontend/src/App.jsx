import { Route, Routes } from "react-router";
import AppLayout from "./layouts/AppLayout.jsx";
import RequireMember from "./layouts/RequireMember.jsx";
import AdminPage from "./pages/AdminPage.jsx";
import CartPage from "./pages/CartPage.jsx";
import CheckoutPage from "./pages/CheckoutPage.jsx";
import HomePage from "./pages/HomePage.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import MemberPage from "./pages/MemberPage.jsx";
import NotFoundPage from "./pages/NotFoundPage.jsx";
import ProductDetailPage from "./pages/ProductDetailPage.jsx";
import RegisterPage from "./pages/RegisterPage.jsx";
import ShopPage from "./pages/ShopPage.jsx";
import StoreInformationPage from "./pages/StoreInformationPage.jsx";
import UiKitPage from "./pages/UiKitPage.jsx";

export default function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<HomePage />} />
        <Route path="shop" element={<ShopPage />} />
        <Route path="thong-tin/:slug" element={<StoreInformationPage />} />
        <Route path="products/:slug" element={<ProductDetailPage />} />
        <Route
          path="products/by-id/:productId"
          element={<ProductDetailPage />}
        />
        <Route path="cart" element={<CartPage />} />
        <Route path="checkout" element={<CheckoutPage />} />
        <Route path="member/login" element={<LoginPage />} />
        <Route path="member/register" element={<RegisterPage />} />
        <Route element={<RequireMember />}>
          <Route path="member" element={<MemberPage />} />
        </Route>
        <Route element={<RequireMember adminOnly />}>
          <Route path="admin" element={<AdminPage />} />
        </Route>
        {import.meta.env.DEV && <Route path="ui-kit" element={<UiKitPage />} />}
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
