import { useId } from "react";

export default function FormField({
  as: Control,
  label,
  id,
  loading = false,
  error,
  disabled = false,
  className = "",
  "aria-describedby": describedBy,
  "aria-invalid": invalid,
  ...props
}) {
  const generatedId = useId();
  const controlId = id ?? generatedId;
  const errorId = `${controlId}-error`;
  const description = [describedBy, error && errorId].filter(Boolean).join(" ");

  return (
    <div className="min-w-0">
      <label
        htmlFor={controlId}
        className="mb-1 flex items-center gap-2 font-medium"
      >
        {label}
        {loading && (
          <span
            aria-hidden="true"
            className="size-3 shrink-0 animate-spin rounded-full border-2 border-current border-r-transparent motion-reduce:animate-none"
          />
        )}
      </label>

      <Control
        {...props}
        id={controlId}
        disabled={disabled || loading}
        aria-busy={loading || undefined}
        aria-invalid={error ? true : invalid}
        aria-describedby={description || undefined}
        className={`store-field ${className}`}
      />

      {error && (
        <p id={errorId} className="mt-1 text-sm text-red-800">
          {error}
        </p>
      )}
    </div>
  );
}
