import { useId, useState } from "react";
import { Link } from "react-router";
import { useCatalogOptions } from "../hooks/useCatalogOptions.js";
import { getProductImageUrl } from "../utils/getProductImageUrl.js";
import Button from "./ui/Button.jsx";
import EmptyState from "./ui/EmptyState.jsx";
import Icon from "./ui/Icon.jsx";

const categoryPhotos = {
  "dong-ho-thoi-trang": "petite-pearl",
  "dong-ho-the-thao": "active-blue",
  "dong-ho-co-dien": "classic-cream",
  "dong-ho-da-ngoai": "field-olive",
};

function CategoryTile({ category }) {
  const [imageFailed, setImageFailed] = useState(false);
  const photo = categoryPhotos[category.slug];
  const image = photo
    ? getProductImageUrl({ image_url: `products/demo/${photo}.webp` })
    : undefined;

  return (
    <Link
      to={{
        pathname: "/shop",
        search: new URLSearchParams({ category: category.slug }).toString(),
      }}
      className="group flex h-full min-w-0 flex-col overflow-hidden rounded-xl border border-ink/10 bg-white transition-colors hover:border-bronze/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bronze"
    >
      {image && (
        <div className="relative grid aspect-[5/4] place-items-center bg-stone">
          {imageFailed ? (
            <Icon name="watch" className="size-8 text-muted" />
          ) : (
            <img
              src={image}
              alt=""
              width="640"
              height="640"
              loading="lazy"
              onError={() => setImageFailed(true)}
              className="absolute inset-0 size-full object-cover transition-transform motion-safe:group-hover:scale-105"
            />
          )}
        </div>
      )}
      <span className="flex min-h-14 flex-1 items-center justify-between gap-2 px-3 py-2 text-sm font-semibold sm:px-4 sm:text-base wrap-anywhere text-ink group-hover:text-bronze">
        {category.name}
        <Icon name="arrow" className="size-4 shrink-0 text-bronze" />
      </span>
    </Link>
  );
}

export default function FeaturedCategories() {
  const headingId = useId();
  const { result, retry } = useCatalogOptions("categories");
  const categories = result.options?.slice(0, 4) ?? [];

  return (
    <section
      id="categories"
      aria-labelledby={headingId}
      className="mt-8 sm:mt-14"
    >
      <h2 id={headingId} className="section-title">
        Danh mục nổi bật
      </h2>
      {result.status === "loading" && (
        <p className="mt-3" role="status">
          Đang tải danh mục…
        </p>
      )}
      {result.status === "error" && (
        <>
          <p className="mt-3 text-red-800" role="alert">
            {result.message}
          </p>
          <Button className="mt-3" error onClick={retry}>
            Tải lại danh mục
          </Button>
        </>
      )}
      {result.status === "success" &&
        (categories.length ? (
          <ul className="mt-5 grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-4">
            {categories.map((category) => (
              <li key={category.slug} className="min-w-0">
                <CategoryTile category={category} />
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState className="mt-4" title="Chưa có danh mục." />
        ))}
    </section>
  );
}
