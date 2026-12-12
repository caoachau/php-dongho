import { Link } from "react-router";
import watchImage from "../assets/heritage-automatic.webp";
import Icon from "./ui/Icon.jsx";

export default function HomeHero() {
  return (
    <section
      aria-labelledby="home-hero-title"
      className="store-banner grid sm:grid-cols-[1.03fr_1fr]"
    >
      <div className="flex min-w-0 flex-col items-start justify-center px-5 py-6 sm:px-8 sm:py-10 md:px-10 md:py-12 lg:px-16">
        <h1
          id="home-hero-title"
          className="font-serif text-[clamp(2.3rem,9.5vw,3.4rem)] leading-[1.12] font-medium tracking-[-0.045em] text-canvas sm:text-[clamp(3rem,5.5vw,5.7rem)]"
        >
          <span className="block">Đồng hồ</span>{" "}
          <span className="block">đeo tay</span>
        </h1>
        <p className="mt-3 max-w-[32ch] text-sm leading-relaxed text-canvas/85 sm:mt-5 sm:text-base">
          Khám phá đồng hồ dây da, dây thép và các mẫu thể thao để tìm chiếc hợp
          với bạn.
        </p>
        <Link
          to="/shop"
          className="mt-5 inline-flex min-h-12 w-full items-center justify-center gap-3 rounded-lg bg-canvas px-4 py-3 text-center text-sm font-semibold text-forest hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-canvas sm:mt-7 sm:w-auto sm:px-5"
        >
          Khám phá cửa hàng
          <Icon name="arrow" className="size-4 shrink-0" />
        </Link>
      </div>

      <figure className="relative min-w-0 overflow-hidden bg-stone sm:min-h-80 md:min-h-96 lg:min-h-[31rem]">
        <div className="relative grid aspect-[5/4] place-items-center sm:absolute sm:inset-0 sm:aspect-auto">
          <img
            src={watchImage}
            alt="Đồng hồ Tissot Heritage Automatic với mặt số xanh và dây thép"
            width={640}
            height={640}
            fetchPriority="high"
            className="absolute inset-0 size-full object-cover"
          />
        </div>
        <figcaption className="px-4 py-2 text-center text-xs font-medium text-forest sm:absolute sm:right-4 sm:bottom-4 sm:max-w-[calc(100%-2rem)] sm:rounded-md sm:bg-canvas/95 sm:px-3">
          Tissot Heritage Automatic
        </figcaption>
      </figure>
    </section>
  );
}
