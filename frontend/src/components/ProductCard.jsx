import { Link } from "react-router";
import { getProductImageUrl } from "../utils/getProductImageUrl.js";
import {
  formatPrice,
  getNonNegativeNumber,
  isSaleDisabled,
} from "../utils/productValues.js";
import ProductImage from "./ProductImage.jsx";
import Badge from "./ui/Badge.jsx";
import Icon from "./ui/Icon.jsx";

export default function ProductCard({ product, to, heading: Heading = "h3" }) {
  const { name, price, stock } = product;
  const image = getProductImageUrl(product);
  const quantity = getNonNegativeNumber(stock);
  const saleDisabled = isSaleDisabled(product.status);

  return (
    <article className="group relative flex h-full min-w-0 flex-col overflow-hidden rounded-xl border border-ink/10 bg-white transition-colors hover:border-bronze/40 focus-within:ring-2 focus-within:ring-bronze">
      <div className="relative">
        <ProductImage
          key={image}
          src={image}
          name={name}
          className="aspect-square"
        />
        {(saleDisabled || quantity !== null) && (
          <div className="pointer-events-none absolute top-2 left-2 sm:top-3 sm:left-3">
            <Badge tone={saleDisabled || quantity === 0 ? "danger" : "success"}>
              {saleDisabled
                ? "Ngừng bán"
                : quantity === 0
                  ? "Hết hàng"
                  : "Còn hàng"}
            </Badge>
          </div>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-2 p-3 sm:p-4">
        <Heading className="text-sm leading-snug font-semibold wrap-anywhere text-ink sm:text-base">
          {name}
        </Heading>
        <p className="text-sm font-semibold wrap-anywhere text-bronze sm:text-base">
          {formatPrice(price)}
        </p>
        {to && (
          <Link
            to={to}
            aria-label={`Xem chi tiết ${name}`}
            className="store-link mt-auto w-fit after:absolute after:inset-0"
          >
            Xem chi tiết
            <Icon name="arrow" className="size-4 shrink-0" />
          </Link>
        )}
      </div>
    </article>
  );
}
