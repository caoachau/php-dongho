import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router";
import { useMemberSession } from "../components/cart/sessionContext.js";
import Button from "../components/ui/Button.jsx";
import FormField from "../components/ui/FormField.jsx";
import Icon from "../components/ui/Icon.jsx";
import { registerMember } from "../services/member.js";

const fields = [
  { name: "name", label: "Họ và tên", type: "text", autoComplete: "name" },
  { name: "email", label: "Email", type: "email", autoComplete: "email" },
  {
    name: "password",
    label: "Mật khẩu",
    type: "password",
    autoComplete: "new-password",
  },
  {
    name: "password_confirmation",
    label: "Nhập lại mật khẩu",
    type: "password",
    autoComplete: "new-password",
  },
];

function focusFirstError(form, errors) {
  const field = fields.find(({ name }) => errors[name]);
  if (field)
    requestAnimationFrame(() => form.elements.namedItem(field.name)?.focus());
}

export default function RegisterPage() {
  const session = useMemberSession();
  const navigate = useNavigate();
  const [pending, setPending] = useState(false);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");

  if (session.status === "member") return <Navigate to="/member" replace />;

  async function submit(event) {
    event.preventDefault();
    if (pending || !session.enabled || session.status !== "guest") return;
    const form = event.currentTarget;
    const data = new FormData(form);
    const values = Object.fromEntries(
      fields.map(({ name }) => [name, String(data.get(name) ?? "")]),
    );
    values.name = values.name.trim();
    values.email = values.email.trim();
    const nextErrors = {};
    if (!values.name) nextErrors.name = "Vui lòng nhập họ và tên.";
    if (!values.email || form.elements.namedItem("email").validity.typeMismatch)
      nextErrors.email = "Vui lòng nhập email hợp lệ.";
    if (!values.password) nextErrors.password = "Vui lòng nhập mật khẩu.";
    if (
      !values.password_confirmation ||
      values.password !== values.password_confirmation
    )
      nextErrors.password_confirmation = "Vui lòng nhập lại mật khẩu cho khớp.";

    setMessage("");
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) {
      focusFirstError(form, nextErrors);
      return;
    }

    setPending(true);
    try {
      await registerMember(values);
      navigate("/member", {
        replace: true,
        state: { registrationComplete: true },
      });
      session.retry();
    } catch (error) {
      const response = error.cause?.response;
      const backendErrors =
        response?.status === 422 ? response.data?.errors : null;
      const fieldErrors = {};
      for (const { name } of fields) {
        const text = backendErrors?.[name];
        const messages = Array.isArray(text) ? text : [text];
        const errorText = messages
          .filter((entry) => typeof entry === "string" && entry.trim())
          .join(" ");
        if (errorText) fieldErrors[name] = errorText;
      }
      if (Object.keys(fieldErrors).length) {
        setErrors(fieldErrors);
        focusFirstError(form, fieldErrors);
      } else {
        setMessage(
          response?.status === 422 && typeof response.data?.message === "string"
            ? response.data.message
            : error.message,
        );
      }
    } finally {
      setPending(false);
    }
  }

  return (
    <section
      className="mx-auto max-w-xl rounded-2xl border border-ink/10 bg-white p-5 sm:p-10"
      aria-labelledby="registration-title"
    >
      <div className="grid size-12 place-items-center rounded-full bg-stone text-forest">
        <Icon name="user" className="size-6" />
      </div>
      <h1 id="registration-title" className="store-title mt-4">
        Đăng ký tài khoản
      </h1>
      {!session.enabled && (
        <p className="mt-3 text-sm text-muted">
          Đăng ký sẽ khả dụng khi máy chủ tài khoản được kết nối.
        </p>
      )}
      {session.status === "checking" && (
        <p role="status" className="mt-3 text-sm text-muted">
          Đang kiểm tra phiên đăng nhập…
        </p>
      )}
      {session.status === "error" && (
        <div className="mt-3">
          <p role="alert" className="text-sm text-red-800">
            Không kiểm tra được phiên đăng nhập.
          </p>
          <button type="button" onClick={session.retry} className="store-link">
            Thử lại
          </button>
        </div>
      )}
      <form
        noValidate
        onSubmit={submit}
        className="mt-5 space-y-4"
        onChange={(event) => {
          const { name } = event.target;
          setErrors((current) => ({ ...current, [name]: undefined }));
          setMessage("");
        }}
      >
        {fields.map((field) => (
          <FormField
            key={field.name}
            as="input"
            {...field}
            required
            disabled={pending}
            error={errors[field.name]}
          />
        ))}
        {message && (
          <p role="alert" className="text-sm text-red-800">
            {message}
          </p>
        )}
        <Button
          type="submit"
          loading={pending}
          disabled={!session.enabled || session.status !== "guest"}
          className="w-full"
        >
          Đăng ký
        </Button>
      </form>
      <div className="mt-4 flex flex-wrap items-center gap-x-2 text-sm text-muted">
        <span>Đã có tài khoản?</span>
        <Link to="/member/login" className="store-link">
          Đăng nhập
        </Link>
      </div>
    </section>
  );
}
