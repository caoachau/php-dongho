import { useId, useState } from "react";
import { getProductImages } from "../utils/getProductImageUrl.js";
import ProductImage from "./ProductImage.jsx";
import Icon from "./ui/Icon.jsx";

export default function ProductGallery({ product }) {
  const mainImageId = useId();
  const images = getProductImages(product);
  const [selectedImage, setSelectedImage] = useState(null);
  const [failedImages, setFailedImages] = useState([]);
  const available = images.filter((src) => !failedImages.includes(src));
  const active = available.includes(selectedImage)
    ? selectedImage
    : available[0];
  const activeIndex = images.indexOf(active);

  function markFailed(src) {
    setFailedImages((current) =>
      current.includes(src) ? current : [...current, src],
    );
  }

  return (
    <div role="group" aria-label="Ảnh sản phẩm" className="min-w-0">
      <div id={mainImageId}>
        <ProductImage
          key={active}
          src={active}
          name={
            images.length > 1
              ? `${product.name}, ảnh ${activeIndex + 1}`
              : product.name
          }
          priority
          onImageError={() => markFailed(active)}
          className={
            active
              ? "aspect-square rounded-2xl border border-ink/10"
              : "min-h-36 rounded-2xl border border-ink/10 md:aspect-[4/3]"
          }
        />
      </div>
      {images.length > 1 && (
        <>
          <p role="status" className="sr-only">
            {active
              ? `Đang hiển thị ảnh ${activeIndex + 1} trên ${images.length}`
              : "Chưa có ảnh tải được"}
          </p>
          <ul
            aria-label="Chọn ảnh sản phẩm"
            className="mt-3 flex flex-wrap gap-2"
          >
            {images.map((src, index) => {
              const failed = failedImages.includes(src);
              return (
                <li key={src}>
                  <button
                    type="button"
                    aria-label={
                      failed
                        ? `Ảnh ${index + 1} không tải được`
                        : `Xem ảnh ${index + 1}`
                    }
                    aria-controls={mainImageId}
                    aria-pressed={src === active}
                    disabled={failed}
                    onClick={() => setSelectedImage(src)}
                    className="grid size-16 place-items-center overflow-hidden rounded-lg border border-ink/15 bg-stone text-muted enabled:hover:border-bronze focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bronze disabled:opacity-60 aria-pressed:border-bronze aria-pressed:ring-1 aria-pressed:ring-bronze sm:size-20"
                  >
                    {failed ? (
                      <Icon name="watch" className="size-6" />
                    ) : (
                      <img
                        src={src}
                        alt=""
                        loading="lazy"
                        onError={() => markFailed(src)}
                        className="size-full object-cover"
                      />
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </div>
  );
}
