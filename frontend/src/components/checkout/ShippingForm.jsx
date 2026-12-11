import { useState } from "react";
import Button from "../ui/Button.jsx";
import FormField from "../ui/FormField.jsx";

const fields = [
  {
    name: "receiver_name",
    label: "Họ và tên người nhận",
    as: "input",
    autoComplete: "shipping name",
    maxLength: 100,
    required: true,
  },
  {
    name: "receiver_phone",
    label: "Số điện thoại",
    as: "input",
    type: "tel",
    inputMode: "tel",
    autoComplete: "shipping tel",
    maxLength: 20,
    required: true,
  },
  {
    name: "receiver_email",
    label: "Email",
    as: "input",
    type: "email",
    autoComplete: "shipping email",
    maxLength: 255,
    required: true,
  },
  {
    name: "shipping_address",
    label: "Địa chỉ nhận hàng",
    as: "textarea",
    autoComplete: "shipping street-address",
    maxLength: 500,
    rows: 3,
    required: true,
  },
  {
    name: "note",
    label: "Ghi chú giao hàng (không bắt buộc)",
    as: "textarea",
    rows: 2,
  },
];

function validate(form) {
  const values = new FormData(form);
  const errors = {};

  for (const { name, label, required, maxLength } of fields) {
    const value = String(values.get(name) ?? "").trim();
    if (required && !value) {
      errors[name] = `Vui lòng nhập ${label.toLowerCase()}.`;
    } else if (maxLength && value.length > maxLength) {
      errors[name] = `Vui lòng nhập tối đa ${maxLength} ký tự.`;
    } else if (name === "receiver_phone") {
      const phone = value.replace(/[\s().-]/g, "").replace(/^\+84/, "0");
      if (!/^0[1-9]\d{8,9}$/.test(phone)) {
        errors[name] =
          "Nhập số điện thoại Việt Nam, ví dụ 0912345678 hoặc +84 912 345 678.";
      }
    } else if (name === "receiver_email") {
      const email = form.elements.namedItem(name);
      if (
        email.validity.typeMismatch ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
      ) {
        errors[name] = "Nhập email hợp lệ, ví dụ ten@example.com.";
      }
    }
  }

  return errors;
}

export default function ShippingForm() {
  const [errors, setErrors] = useState({});
  const [confirmed, setConfirmed] = useState(false);

  function checkDetails(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const nextErrors = validate(form);
    const firstInvalid = Object.keys(nextErrors)[0];
    setErrors(nextErrors);
    setConfirmed(!firstInvalid);
    if (firstInvalid)
      requestAnimationFrame(() =>
        form.elements.namedItem(firstInvalid)?.focus(),
      );
  }

  return (
    <form
      noValidate
      aria-labelledby="checkout-shipping"
      onSubmit={checkDetails}
      onChange={(event) => {
        setConfirmed(false);
        if (Object.keys(errors).length)
          setErrors(validate(event.currentTarget));
      }}
      className="min-w-0 rounded-2xl border border-ink/10 bg-white p-4 sm:p-6"
    >
      <h2 id="checkout-shipping" className="font-serif text-2xl">
        Thông tin nhận hàng
      </h2>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        {fields.map(({ name, ...field }) => (
          <div
            key={name}
            className={
              name === "receiver_phone" || name === "receiver_email"
                ? "min-w-0"
                : "min-w-0 sm:col-span-2"
            }
          >
            <FormField
              {...field}
              name={name}
              error={errors[name]}
              className={field.as === "textarea" ? "resize-y py-2" : undefined}
            />
          </div>
        ))}
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <Button type="submit" className="w-full sm:w-auto">
          Kiểm tra thông tin
        </Button>
        <p role="status" className="text-sm font-medium text-forest">
          {confirmed && "Thông tin nhận hàng hợp lệ."}
        </p>
      </div>
    </form>
  );
}
