export default function EmptyState({
  title,
  description,
  action,
  className = "",
}) {
  return (
    <div
      className={`rounded-xl border border-dashed border-ink/20 bg-canvas px-4 py-6 text-center wrap-anywhere ${className}`}
    >
      <div role="status" aria-atomic="true">
        <p className="font-semibold text-ink">{title}</p>
        {description && (
          <p className="mt-1 text-sm text-ink/75">{description}</p>
        )}
      </div>
      {action && <div className="mt-3">{action}</div>}
    </div>
  );
}
