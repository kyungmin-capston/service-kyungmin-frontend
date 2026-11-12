import { ImageWithFallback } from "@/components/figma/ImageWithFallback";
import type { ImageCrop } from "@/types/storage";
import { classNames } from "@/styles/classNames";

interface CroppedImageProps {
  src: string;
  alt: string;
  className?: string;
  crop?: ImageCrop | null;
}

export function CroppedImage({ src, alt, className, crop }: CroppedImageProps) {
  const isValidCrop = crop
    && crop.width > 0
    && crop.height > 0
    && crop.x >= 0
    && crop.y >= 0
    && crop.x + crop.width <= 1.000001
    && crop.y + crop.height <= 1.000001;
  const imageStyle = isValidCrop
    ? {
        position: "absolute" as const,
        left: `${(-crop.x / crop.width) * 100}%`,
        top: `${(-crop.y / crop.height) * 100}%`,
        width: `${(1 / crop.width) * 100}%`,
        height: `${(1 / crop.height) * 100}%`,
        maxWidth: "none",
        objectFit: "cover" as const,
      }
    : {
        left: 0,
        top: 0,
        width: "100%",
        height: "100%",
        objectFit: "cover" as const,
      };

  return (
    <div className={classNames("cropped-image", className)}>
      <ImageWithFallback
        src={src}
        alt={alt}
        className="cropped-image__source"
        style={imageStyle}
      />
    </div>
  );
}
