import { Link } from "react-router";

const linkStyle =
  "inline-flex min-h-11 items-center rounded-lg border border-ink/15 px-3 text-sm font-medium";

function PageLink({ to, children }) {
  return to ? (
    <Link
      to={to}
      className={`${linkStyle} text-bronze hover:bg-canvas focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bronze`}
    >
      {children}
    </Link>
  ) : (
    <span aria-disabled="true" className={`${linkStyle} text-ink/50`}>
      {children}
    </span>
  );
}

export default function ProductPagination({
  currentPage,
  lastPage,
  pageLink,
  label = "Phân trang sản phẩm",
}) {
  if (lastPage <= 1) return null;

  return (
    <nav
      aria-label={label}
      className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-ink/10 pt-4"
    >
      <PageLink to={currentPage > 1 ? pageLink(currentPage - 1) : null}>
        Trang trước
      </PageLink>
      <p className="text-sm tabular-nums text-ink">
        Trang {currentPage} / {lastPage}
      </p>
      <PageLink to={currentPage < lastPage ? pageLink(currentPage + 1) : null}>
        Trang sau
      </PageLink>
    </nav>
  );
}
