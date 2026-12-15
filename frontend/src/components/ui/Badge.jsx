const colors = {
  success: "bg-emerald-50 text-emerald-800",
  danger: "bg-red-50 text-red-800",
};

export default function Badge({ children, tone = "success" }) {
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${colors[tone]}`}
    >
      {children}
    </span>
  );
}
