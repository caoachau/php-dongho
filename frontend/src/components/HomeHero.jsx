import { useState } from "react";
import { Link } from "react-router";
import { getProductImageUrl } from "../utils/getProductImageUrl.js";
import Icon from "./ui/Icon.jsx";

const watchImage = getProductImageUrl({
  image_url: "products/demo/heritage-automatic.webp",
});

export default function HomeHero() {
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <section
      aria-labelledby="home-hero-title"
      className="grid overflow-hidden rounded-2xl bg-forest text-white md:grid-cols-[1.03fr_1fr] xl:rounded-3xl"
    >
      <div className="flex min-w-0 flex-col items-start justify-center px-6 py-9 sm:px-10 sm:py-12 lg:px-16">
        <h1
          id="home-hero-title"
          className="max-w-[9ch] font-serif text-[clamp(3.2rem,6vw,6rem)] leading-[0.99] tracking-[-0.045em] text-canvas"
        >
          <span className="block">Đồng hồ</span>{" "}
          <span className="block">đeo tay</span>
        </h1>
        <p className="mt-5 max-w-[32ch] text-sm leading-relaxed text-canvas/85 sm:text-base">
          Khám phá đồng hồ dây da, dây thép và các mẫu thể thao để tìm chiếc hợp
          với bạn.
        </p>
        <Link
          to="/shop"
          className="mt-7 inline-flex min-h-12 items-center justify-center gap-3 rounded-lg bg-canvas px-5 py-3 text-sm font-semibold text-forest hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-canvas"
        >
          Khám phá cửa hàng
          <Icon name="arrow" className="size-4" />
        </Link>
      </div>

      <figure className="relative grid aspect-square min-w-0 place-items-center overflow-hidden bg-stone md:aspect-auto md:min-h-96 lg:min-h-[31rem]">
        {imageFailed ? (
          <Icon name="watch" className="size-16 text-muted" />
        ) : (
          <>
            <img
              src={watchImage}
              alt="Đồng hồ Tissot Heritage Automatic với mặt số xanh và dây thép"
              width={640}
              height={640}
              fetchPriority="high"
              onError={() => setImageFailed(true)}
              className="absolute inset-0 size-full object-cover"
            />
            <figcaption className="absolute right-3 bottom-3 max-w-[calc(100%-1.5rem)] rounded-md bg-canvas/95 px-3 py-2 text-xs font-medium text-forest sm:right-5 sm:bottom-5">
              Tissot Heritage Automatic
            </figcaption>
          </>
        )}
      </figure>
    </section>
  );
}
