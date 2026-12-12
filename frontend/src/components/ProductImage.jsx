import { useState } from "react";
import Icon from "./ui/Icon.jsx";

export default function ProductImage({
  src,
  name,
  className = "",
  priority = false,
  onImageError,
}) {
  const [failed, setFailed] = useState(false);

  return (
    <div
      className={`relative grid place-items-center overflow-hidden bg-stone bg-[radial-gradient(ellipse_at_center,#f7f5f0,transparent_72%)] ${className}`}
    >
      {src && !failed ? (
        <img
          src={src}
          alt={name}
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : undefined}
          onError={() => {
            setFailed(true);
            onImageError?.();
          }}
          className="absolute inset-0 size-full object-contain"
        />
      ) : (
        <span className="flex flex-col items-center gap-2 px-2 text-center text-xs text-muted">
          <Icon name="watch" className="size-7" />
          Chưa có ảnh
        </span>
      )}
    </div>
  );
}
