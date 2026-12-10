export default function ProductGridSkeleton({ count = 6, className }) {
  return (
    <ul aria-hidden="true" className={className}>
      {Array.from({ length: count }, (_, index) => (
        <li
          key={index}
          className="overflow-hidden rounded-2xl border border-ink/10 bg-white shadow-sm motion-safe:animate-pulse"
        >
          <div className="aspect-square bg-ink/10" />
          <div className="space-y-2 p-4">
            <div className="h-6 w-16 max-w-full rounded-full bg-ink/10" />
            <div className="h-6 w-full rounded bg-ink/10" />
            <div className="h-5 w-1/2 rounded bg-ink/10" />
            <div className="flex h-11 items-center">
              <div className="h-4 w-20 max-w-full rounded bg-ink/10" />
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}
