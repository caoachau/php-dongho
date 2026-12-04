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
    : "bg-bronze enabled:hover:bg-bronze/90";

  return (
    <button
      {...props}
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={`min-h-11 rounded-lg px-4 py-2 font-medium text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bronze disabled:cursor-not-allowed disabled:opacity-60 ${colors} ${className}`}
    >
      {loading ? loadingText : children}
    </button>
  );
}
