import { Link, Navigate, Outlet, useLocation } from "react-router";
import { useMemberSession } from "../components/cart/sessionContext.js";
import Button from "../components/ui/Button.jsx";

export default function RequireMember({ adminOnly = false }) {
  const session = useMemberSession();
  const { pathname, search, hash, state } = useLocation();

  if (session.status === "checking") {
    return (
      <p role="status" className="text-muted">
        Đang kiểm tra phiên đăng nhập…
      </p>
    );
  }
  if (session.status === "error") {
    return (
      <div>
        <p role="alert" className="mb-3 text-red-800">
          Không kiểm tra được phiên đăng nhập.
        </p>
        <Button onClick={session.retry}>Thử lại</Button>
      </div>
    );
  }
  if (session.status !== "member") {
    return (
      <Navigate
        to="/member/login"
        replace
        state={{
          returnTo: `${pathname}${search}${hash}`,
          registrationComplete: state?.registrationComplete === true,
        }}
      />
    );
  }
  if (adminOnly && session.user.role !== "admin") {
    return (
      <section>
        <h1 className="store-title">Bạn không có quyền quản trị</h1>
        <Link to="/member" className="store-link mt-4">
          Về tài khoản
        </Link>
      </section>
    );
  }
  return <Outlet />;
}
