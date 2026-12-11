import { Link, useParams } from "react-router";
import Icon from "../components/ui/Icon.jsx";
import {
  storeInformation,
  storeInformationPath,
} from "../utils/storeInformation.js";
import NotFoundPage from "./NotFoundPage.jsx";

export default function StoreInformationPage() {
  const { slug } = useParams();
  const group = storeInformation.find(({ pages }) =>
    pages.some((page) => page.slug === slug),
  );
  const page = group?.pages.find((item) => item.slug === slug);
  if (!page) return <NotFoundPage />;

  return (
    <>
      <nav
        className="mb-4 flex flex-wrap items-center gap-x-2 text-sm text-muted"
        aria-label="Vị trí hiện tại"
      >
        <Link to="/" className="store-link shrink-0">
          Trang chủ
        </Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{group.title}</span>
      </nav>

      <header className="rounded-2xl border-b-4 border-bronze bg-forest px-5 py-8 text-canvas sm:px-9 sm:py-12 lg:px-12">
        <h1 className="store-title max-w-4xl wrap-anywhere text-canvas">
          {page.title}
        </h1>
        <p className="mt-4 max-w-[65ch] text-base leading-relaxed text-canvas/85 sm:text-lg">
          {page.intro}
        </p>
      </header>

      <div className="mt-6 grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_17rem] lg:gap-7">
        <article className="min-w-0 rounded-2xl border border-ink/10 bg-white p-5 sm:p-8 lg:p-10">
          {page.notice && (
            <div className="mb-6 flex items-start gap-3 rounded-lg border border-bronze/20 bg-canvas px-4 py-3 text-sm leading-relaxed text-ink">
              <Icon
                name="help"
                className="mt-0.5 size-5 shrink-0 text-bronze"
              />
              <p>{page.notice}</p>
            </div>
          )}

          <nav
            aria-label="Mục lục"
            className="mb-7 rounded-xl bg-stone px-4 py-3 sm:px-5"
          >
            <h2 className="font-semibold">Mục lục</h2>
            <ul className="mt-1 grid gap-x-5 sm:grid-cols-2">
              {page.sections.map(({ id, title }) => (
                <li key={id} className="min-w-0">
                  <a
                    href={`#${id}`}
                    className="store-link min-h-10 justify-start text-left wrap-anywhere underline decoration-bronze/30 hover:decoration-bronze"
                  >
                    {title}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="divide-y divide-ink/10">
            {page.sections.map(({ id, title, paragraphs, bullets }) => (
              <section
                key={id}
                id={id}
                aria-labelledby={`${id}-title`}
                tabIndex={-1}
                className="scroll-mt-5 py-6 first:pt-0 focus:outline-none"
              >
                <h2
                  id={`${id}-title`}
                  className="font-serif text-2xl leading-snug text-ink sm:text-3xl"
                >
                  {title}
                </h2>
                <div className="mt-3 max-w-[70ch] space-y-3 leading-relaxed text-muted">
                  {paragraphs?.map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                  {bullets && (
                    <ul className="list-disc space-y-2 pl-5 marker:text-bronze">
                      {bullets.map((bullet) => (
                        <li key={bullet}>{bullet}</li>
                      ))}
                    </ul>
                  )}
                </div>
              </section>
            ))}
          </div>

          {page.links && (
            <div className="flex flex-wrap gap-2 border-t border-ink/10 pt-5">
              {page.links.map(({ to, label }, index) => (
                <Link
                  key={to}
                  to={to}
                  className={index === 0 ? "store-primary" : "store-secondary"}
                >
                  {label}
                </Link>
              ))}
            </div>
          )}
        </article>

        <nav
          aria-label={group.title}
          className="min-w-0 rounded-2xl border border-ink/10 bg-stone p-4 sm:p-5 lg:sticky lg:top-5"
        >
          <h2 className="font-serif text-xl">{group.title}</h2>
          <ul className="mt-2 space-y-1">
            {group.pages.map((item) => (
              <li key={item.slug}>
                <Link
                  to={storeInformationPath(item.slug)}
                  aria-current={item.slug === slug ? "page" : undefined}
                  className="flex min-h-11 items-center rounded-lg px-3 py-2 text-sm font-medium wrap-anywhere text-forest hover:bg-white/80 focus-visible:outline-2 focus-visible:outline-bronze aria-[current=page]:bg-white aria-[current=page]:text-bronze"
                >
                  {item.title}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </>
  );
}
