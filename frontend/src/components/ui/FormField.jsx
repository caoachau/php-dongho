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
        className={`min-h-11 w-full rounded-lg border border-ink/50 bg-white px-3 py-2 text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bronze disabled:cursor-not-allowed disabled:bg-canvas disabled:text-ink/70 aria-invalid:border-red-700 ${className}`}
      />

      {error && (
        <p id={errorId} className="mt-1 text-sm text-red-800">
          {error}
        </p>
      )}
    </div>
  );
}
