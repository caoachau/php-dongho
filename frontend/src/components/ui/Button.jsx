export default function Button({
  children,
  type = "button",
  loading = false,
  loadingText = "Đang xử lý…",
  error = false,
  disabled = false,
  className = "",
  ...props
}) {
  const colors = error
    ? "bg-red-800 enabled:hover:bg-red-900"
    : "bg-forest enabled:hover:bg-ink";

  return (
    <button
      {...props}
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={`store-action text-white ${colors} ${className}`}
    >
      {loading ? loadingText : children}
    </button>
  );
}
