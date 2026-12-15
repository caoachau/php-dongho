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
    <article className="group relative flex h-full min-w-0 flex-col store-panel overflow-hidden motion-safe:transition-shadow hover:border-bronze/40 hover:shadow-md focus-within:ring-2 focus-within:ring-bronze">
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
      <div className="flex flex-1 flex-col gap-1.5 p-3 sm:p-4">
        {product.brand?.name && (
          <p className="text-xs leading-snug text-muted">
            {product.brand.name}
          </p>
        )}
        <Heading className="text-base leading-snug font-semibold wrap-anywhere text-ink sm:text-lg">
          {name}
        </Heading>
        <p className="text-base font-semibold tabular-nums wrap-anywhere text-bronze">
          {formatPrice(price)}
        </p>
        {to && (
          <Link
            to={to}
            aria-label={`Xem chi tiết ${name}`}
            className="store-link mt-auto w-fit gap-1.5 after:absolute after:inset-0"
          >
            Xem chi tiết
            <Icon name="arrow" className="size-4 shrink-0" />
          </Link>
        )}
      </div>
    </article>
  );
}
