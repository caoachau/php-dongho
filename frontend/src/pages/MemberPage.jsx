import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router";
import MemberWorkspace from "../layouts/MemberWorkspace.jsx";
import { useMemberSession } from "../components/cart/sessionContext.js";
import Button from "../components/ui/Button.jsx";
import FormField from "../components/ui/FormField.jsx";
import Icon from "../components/ui/Icon.jsx";
import { isExpiredSession } from "../services/member.js";
import {
  isVietnamesePhone,
  normalizeVietnamesePhone,
} from "../utils/phoneNumber.js";

function getProfileFields(user) {
  return {
    name: user.name ?? "",
    phone: user.phone ?? "",
    address: user.address ?? "",
  };
}

function ProfileDatum({ label, children }) {
  return (
    <div className="min-w-0 px-5 py-4 sm:px-6">
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="mt-1 leading-relaxed font-semibold wrap-anywhere text-ink">
        {children || (
          <span className="font-normal text-muted">Chưa cập nhật</span>
        )}
      </dd>
    </div>
  );
}

export default function MemberPage() {
  const session = useMemberSession();
  const { state } = useLocation();
  const [details, setDetails] = useState(() => getProfileFields(session.user));
  const [editingField, setEditingField] = useState(null);
  const [pending, setPending] = useState(null);
  const [errors, setErrors] = useState({});
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const formRef = useRef(null);
  const editButton = useRef(null);
  const addressButton = useRef(null);
  const restoreFocus = useRef(null);
  const writing = useRef(false);

  useEffect(() => {
    if (editingField) {
      formRef.current?.elements.namedItem(editingField)?.focus();
    } else if (restoreFocus.current) {
      const trigger =
        restoreFocus.current === "address" ? addressButton : editButton;
      trigger.current?.focus();
      restoreFocus.current = null;
    }
  }, [editingField]);

  function startEditing(field) {
    setDetails(getProfileFields(session.user));
    setEditingField(field);
    setErrors({});
    setError("");
    setSaved(false);
  }

  function stopEditing() {
    restoreFocus.current = editingField;
    setEditingField(null);
    setErrors({});
    setError("");
  }

  function updateField(event) {
    const { name, value } = event.target;
    setDetails((previous) => ({ ...previous, [name]: value }));
    setErrors((previous) => ({ ...previous, [name]: undefined }));
    setError("");
  }

  async function saveProfile(event) {
    event.preventDefault();
    if (writing.current) return;
    const form = event.currentTarget;
    const name = details.name.trim();
    const phone = normalizeVietnamesePhone(details.phone.trim());
    const address = details.address.trim();
    const nextErrors = {};
    if (!name) nextErrors.name = "Vui lòng nhập họ và tên.";
    if (details.phone.trim() && !isVietnamesePhone(phone)) {
      nextErrors.phone = "Nhập số điện thoại Việt Nam hợp lệ.";
    }
    setErrors(nextErrors);
    setError("");
    const firstInvalid = Object.keys(nextErrors)[0];
    if (firstInvalid) {
      form.elements.namedItem(firstInvalid)?.focus();
      return;
    }

    writing.current = true;
    setPending("save");
    try {
      await session.saveProfile({
        name,
        phone: phone || null,
        address: address || null,
      });
      stopEditing();
      setSaved(true);
    } catch (failure) {
      if (isExpiredSession(failure)) {
        session.expire();
        return;
      }
      const response = failure.cause?.response;
      if (response?.status === 422 && response.data?.errors) {
        const validationErrors = {};
        for (const field of Object.keys(details)) {
          const messages = response.data.errors[field];
          if (Array.isArray(messages))
            validationErrors[field] = messages.join(" ");
        }
        setErrors(validationErrors);
        setError("Vui lòng kiểm tra lại thông tin hồ sơ.");
        const field = Object.keys(validationErrors)[0];
        if (field) {
          requestAnimationFrame(() => form.elements.namedItem(field)?.focus());
        }
      } else {
        setError(failure.message);
      }
    } finally {
      writing.current = false;
      setPending(null);
    }
  }

  const { user } = session;
  const editing = editingField !== null;

  return (
    <MemberWorkspace busy={Boolean(pending)}>
      <section aria-labelledby="member-profile-title" className="min-w-0">
        <h1 id="member-profile-title" className="section-title px-0.5">
          Hồ sơ cá nhân
        </h1>
        {state?.registrationComplete && !saved && (
          <p role="status" className="mt-3 text-sm font-medium text-forest">
            Đăng ký tài khoản thành công.
          </p>
        )}
        {saved && (
          <p
            role="status"
            className="mt-4 flex items-center gap-2 rounded-xl border border-forest/20 bg-white px-4 py-3 text-sm font-medium text-forest"
          >
            <Icon name="check" className="size-4 shrink-0" />
            Đã lưu hồ sơ.
          </p>
        )}
        {error && (
          <p
            role="alert"
            className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
          >
            {error}
          </p>
        )}

        {editing ? (
          <form
            ref={formRef}
            noValidate
            onSubmit={saveProfile}
            className="mt-4 store-panel"
          >
            <div className="border-b border-ink/10 px-5 py-4 sm:px-6">
              <h2 className="font-serif text-xl sm:text-2xl">
                Chỉnh sửa hồ sơ
              </h2>
            </div>
            <div className="grid gap-4 p-5 sm:grid-cols-2 sm:gap-5 sm:p-6">
              <FormField
                as="input"
                name="name"
                label="Họ và tên"
                autoComplete="name"
                maxLength={255}
                value={details.name}
                error={errors.name}
                disabled={Boolean(pending)}
                onChange={updateField}
                required
              />
              <FormField
                as="input"
                name="phone"
                label="Số điện thoại"
                type="tel"
                autoComplete="tel"
                maxLength={20}
                value={details.phone}
                error={errors.phone}
                disabled={Boolean(pending)}
                onChange={updateField}
              />
              <div className="sm:col-span-2">
                <FormField
                  as="textarea"
                  name="address"
                  label="Địa chỉ"
                  autoComplete="street-address"
                  maxLength={500}
                  rows={3}
                  value={details.address}
                  error={errors.address}
                  disabled={Boolean(pending)}
                  onChange={updateField}
                  className="resize-y py-2"
                />
              </div>
            </div>
            <div className="flex flex-wrap justify-end gap-2 border-t border-ink/10 px-5 py-4 sm:px-6">
              <button
                type="button"
                disabled={Boolean(pending)}
                onClick={stopEditing}
                className="store-secondary disabled:opacity-60"
              >
                Hủy thay đổi
              </button>
              <Button
                type="submit"
                disabled={Boolean(pending)}
                loading={pending === "save"}
                loadingText="Đang lưu…"
                className="min-h-12 px-5"
              >
                Lưu hồ sơ
              </Button>
            </div>
          </form>
        ) : (
          <div className="mt-4 grid gap-4">
            <section
              aria-labelledby="contact-title"
              className="overflow-hidden store-panel"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-ink/10 px-5 py-3 sm:px-6">
                <h2
                  id="contact-title"
                  className="font-serif text-xl sm:text-2xl"
                >
                  Thông tin liên hệ
                </h2>
                <button
                  ref={editButton}
                  type="button"
                  disabled={Boolean(pending)}
                  onClick={() => startEditing("name")}
                  className="store-link px-2 text-bronze disabled:opacity-60"
                >
                  <Icon name="edit" className="size-4" /> Chỉnh sửa
                </button>
              </div>
              <dl className="grid divide-y divide-ink/10 sm:grid-cols-2 sm:divide-y-0 sm:[&>div:first-child]:col-span-2 sm:[&>div:first-child]:border-b sm:[&>div:first-child]:border-ink/10 xl:grid-cols-3 xl:[&>div:first-child]:col-span-1 xl:[&>div:first-child]:border-b-0">
                <ProfileDatum label="Họ và tên">{user.name}</ProfileDatum>
                <ProfileDatum label="Email đăng nhập">
                  {user.email}
                </ProfileDatum>
                <ProfileDatum label="Số điện thoại">{user.phone}</ProfileDatum>
              </dl>
            </section>

            <section
              aria-labelledby="address-title"
              className="store-panel p-5 sm:p-6"
            >
              <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
                <div className="flex min-w-0 flex-1 items-start gap-3 sm:gap-4">
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-stone text-bronze">
                    <Icon name="location" className="size-5" />
                  </span>
                  <div className="min-w-0">
                    <h2
                      id="address-title"
                      className="font-serif text-xl sm:text-2xl"
                    >
                      Địa chỉ giao hàng
                    </h2>
                    <p className="mt-1 text-sm leading-relaxed wrap-anywhere whitespace-pre-line text-muted">
                      {user.address || "Bạn chưa thêm địa chỉ."}
                    </p>
                  </div>
                </div>
                <button
                  ref={addressButton}
                  type="button"
                  disabled={Boolean(pending)}
                  onClick={() => startEditing("address")}
                  className="store-link px-2 text-bronze disabled:opacity-60"
                >
                  <Icon
                    name={user.address ? "edit" : "plus"}
                    className="size-4"
                  />
                  {user.address ? "Sửa địa chỉ" : "Thêm địa chỉ"}
                </button>
              </div>
            </section>
          </div>
        )}
      </section>
    </MemberWorkspace>
  );
}
