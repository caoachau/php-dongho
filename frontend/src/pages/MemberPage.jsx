import { useState } from "react";
import { Link, useLocation } from "react-router";
import { useMemberSession } from "../components/cart/sessionContext.js";
import Button from "../components/ui/Button.jsx";
import Icon from "../components/ui/Icon.jsx";

export default function MemberPage() {
  const session = useMemberSession();
  const { state } = useLocation();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  async function logout() {
    if (pending) return;
    setError("");
    setPending(true);
    try {
      await session.logout();
    } catch (error) {
      setError(error.message);
    } finally {
      setPending(false);
    }
  }

  return (
    <section className="mx-auto max-w-xl rounded-2xl border border-ink/10 bg-white p-6 text-center sm:p-10">
      <div className="mx-auto grid size-14 place-items-center rounded-full bg-stone text-forest">
        <Icon name="user" className="size-6" />
      </div>
      <h1 className="store-title mt-4">Tài khoản của bạn</h1>
      {state?.registrationComplete && (
        <p role="status" className="mt-3 text-sm font-medium text-forest">
          Đăng ký tài khoản thành công.
        </p>
      )}
      <p className="mt-4 wrap-anywhere text-muted">
        {session.user.name || session.user.email}
      </p>
      {error && (
        <p role="alert" className="mt-3 text-sm text-red-800">
          {error}
        </p>
      )}
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link to="/shop" className="store-secondary">
          Xem cửa hàng
        </Link>
        <Link to="/cart" className="store-secondary">
          Xem giỏ hàng
        </Link>
        <Button loading={pending} onClick={logout}>
          Đăng xuất
        </Button>
      </div>
    </section>
  );
}
