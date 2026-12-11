import { useState } from "react";
import { Link, Navigate, useLocation } from "react-router";
import { useMemberSession } from "../components/cart/sessionContext.js";
import Button from "../components/ui/Button.jsx";
import FormField from "../components/ui/FormField.jsx";
import Icon from "../components/ui/Icon.jsx";

function getReturnPath(value) {
  if (typeof value !== "string" || !value.startsWith("/")) return "/member";
  try {
    const target = new URL(value, window.location.origin);
    const path = target.pathname.replace(/\/+$/, "").toLowerCase();
    if (
      target.origin === window.location.origin &&
      (path === "/member" || path === "/admin")
    ) {
      return `${target.pathname}${target.search}${target.hash}`;
    }
  } catch {
    return "/member";
  }
  return "/member";
}

export default function LoginPage() {
  const session = useMemberSession();
  const { state } = useLocation();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  if (session.status === "member") {
    return (
      <Navigate
        replace
        to={getReturnPath(state?.returnTo)}
        state={{ registrationComplete: state?.registrationComplete === true }}
      />
    );
  }

  async function submit(event) {
    event.preventDefault();
    if (pending || !session.enabled || session.status !== "guest") return;
    const data = new FormData(event.currentTarget);
    setPending(true);
    setError("");
    try {
      await session.login({
        email: String(data.get("email")).trim(),
        password: String(data.get("password")),
      });
    } catch (error) {
      const status = error.cause?.response?.status;
      setError(
        status === 401 || status === 422
          ? "Email hoặc mật khẩu không chính xác."
          : error.message,
      );
    } finally {
      setPending(false);
    }
  }

  return (
    <section
      className="mx-auto max-w-xl rounded-2xl border border-ink/10 bg-white p-5 sm:p-10"
      aria-labelledby="login-title"
    >
      <div className="grid size-12 place-items-center rounded-full bg-stone text-forest">
        <Icon name="user" className="size-6" />
      </div>
      <h1 id="login-title" className="store-title mt-4">
        Đăng nhập
      </h1>
      {state?.registrationComplete && (
        <p role="status" className="mt-3 font-medium text-forest">
          Đăng ký thành công. Hãy đăng nhập để tiếp tục.
        </p>
      )}
      {!session.enabled && (
        <p className="mt-3 text-sm text-muted">
          Đăng nhập sẽ khả dụng khi máy chủ tài khoản được kết nối.
        </p>
      )}
      {session.status === "checking" && (
        <p role="status" className="mt-3 text-muted">
          Đang kiểm tra phiên đăng nhập…
        </p>
      )}
      {session.status === "error" && (
        <div className="mt-3">
          <p role="alert" className="text-sm text-red-800">
            Không kiểm tra được phiên đăng nhập.
          </p>
          <button type="button" className="store-link" onClick={session.retry}>
            Thử lại
          </button>
        </div>
      )}
      <form
        className="mt-5 space-y-4"
        onSubmit={submit}
        onChange={() => setError("")}
      >
        <FormField
          as="input"
          label="Email"
          name="email"
          type="email"
          autoComplete="username"
          required
          disabled={pending}
        />
        <FormField
          as="input"
          label="Mật khẩu"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          disabled={pending}
        />
        {error && (
          <p role="alert" className="text-sm text-red-800">
            {error}
          </p>
        )}
        <Button
          type="submit"
          loading={pending}
          disabled={!session.enabled || session.status !== "guest"}
          className="w-full"
        >
          Đăng nhập
        </Button>
      </form>
      <div className="mt-4 flex flex-wrap items-center gap-x-2 text-sm text-muted">
        <span>Chưa có tài khoản?</span>
        <Link to="/member/register" className="store-link">
          Đăng ký
        </Link>
      </div>
    </section>
  );
}
