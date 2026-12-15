import { Link } from "react-router";
import watchImage from "../assets/heritage-automatic.webp";
import Icon from "./ui/Icon.jsx";

export default function AccountAccess({ id, title, children }) {
  return (
    <div className="mx-auto max-w-5xl">
      <nav aria-label="Vị trí hiện tại" className="store-breadcrumb">
        <Link to="/" className="store-link">
          Trang chủ
        </Link>
        <Icon name="chevronRight" className="size-3" />
        <span aria-current="page">{title}</span>
      </nav>
      <section
        aria-labelledby={id}
        className="store-panel grid overflow-hidden lg:grid-cols-[0.95fr_1.05fr]"
      >
        <div
          className="relative hidden min-h-full overflow-hidden bg-forest lg:block"
          aria-hidden="true"
        >
          <img
            src={watchImage}
            alt=""
            className="absolute inset-0 size-full object-cover"
          />
        </div>
        <div className="min-w-0 p-5 sm:p-9 lg:p-10">
          <span className="grid size-11 place-items-center rounded-full bg-stone text-bronze">
            <Icon name="user" className="size-5" />
          </span>
          <h1 id={id} className="store-title mt-4">
            {title}
          </h1>
          {children}
        </div>
      </section>
    </div>
  );
}
