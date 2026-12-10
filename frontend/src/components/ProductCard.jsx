import { useState } from "react";
import { Link } from "react-router";
import { getProductImageUrl } from "../utils/getProductImageUrl.js";
import Badge from "./ui/Badge.jsx";

const currency = new Intl.NumberFormat("vi-VN", {
  style: "currency",
  currency: "VND",
});

function getNonNegativeNumber(value) {
  if (
    typeof value !== "number" &&
    !(typeof value === "string" && value.trim())
  ) {
    return null;
  }

  const number = Number(value);
  return Number.isFinite(number) && number >= 0 ? number : null;
}

function ProductImage({ src, name }) {
  const [failed, setFailed] = useState(false);

  return (
    <div className="relative grid aspect-square place-items-center overflow-hidden bg-canvas">
      {src && !failed ? (
        <img
          src={src}
          alt={name}
          loading="lazy"
          onError={() => setFailed(true)}
          className="absolute inset-0 h-full w-full object-contain"
        />
      ) : (
        <span className="text-sm text-ink/75">Chưa có ảnh</span>
      )}
    </div>
  );
}

export default function ProductCard({ product, to, heading: Heading = "h3" }) {
  const { name, price, stock } = product;
  const image = getProductImageUrl(product);
  const amount = getNonNegativeNumber(price);
  const quantity = getNonNegativeNumber(stock);

  return (
    <article className="flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border border-ink/10 bg-white shadow-sm">
      <ProductImage key={image} src={image} name={name} />
      <div className="flex flex-1 flex-col items-start gap-2 p-4">
        {quantity !== null && (
          <Badge tone={quantity === 0 ? "danger" : "success"}>
            {quantity === 0 ? "Hết hàng" : "Còn hàng"}
          </Badge>
        )}
        <Heading className="w-full font-semibold wrap-anywhere text-ink">
          {name}
        </Heading>
        <p className="w-full pb-1 text-sm font-semibold wrap-anywhere text-bronze">
          {amount === null ? "Liên hệ để biết giá" : currency.format(amount)}
        </p>
        {to && (
          <Link
            to={to}
            aria-label={`Xem chi tiết ${name}`}
            className="mt-auto inline-flex min-h-11 items-center rounded-lg px-2 text-sm font-medium text-bronze underline underline-offset-4 hover:bg-bronze/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bronze"
          >
            Xem chi tiết
          </Link>
        )}
      </div>
    </article>
  );
}
