import { useState } from "react";
import { DrinkArt } from "./DrinkArt";

interface CrispyImageProps {
  src: string;
  alt: string;
  width?: number;
  className?: string;
  eager?: boolean;
}

export function getOptimizedImageUrl(src: string, width = 640): string {
  if (!src || src.startsWith("drink:") || src.startsWith("item:")) return src;
  if (import.meta.env.PROD && src.startsWith("/")) {
    return `/.netlify/images?url=${encodeURIComponent(src)}&w=${width}&q=82`;
  }
  return src;
}

export function CrispyImage({
  src,
  alt,
  width = 640,
  className = "",
  eager = false,
}: CrispyImageProps) {
  const [loaded, setLoaded] = useState(eager);
  const resolved = loaded || eager;

  if (src.startsWith("drink:") || src.startsWith("item:")) {
    const kind = src.replace(/^(drink|item):/, "");
    return <DrinkArt kind={kind} className={className} />;
  }

  const finalSrc = getOptimizedImageUrl(src, width);
  const isPngCutout =
    src.startsWith("/images/menu/") && src.toLowerCase().endsWith(".png");
  const isMenuStudio = src.startsWith("/images/menu/");

  return (
    <div
      className={`relative overflow-hidden ${
        isMenuStudio ? "bg-white" : "bg-[#FAFAFA]"
      } ${className}`}
    >
      {!resolved && (
        <div
          className={`absolute inset-0 ${isMenuStudio ? "bg-white" : "bg-[#F3F3F5]"}`}
        />
      )}
      <img
        src={finalSrc}
        alt={alt}
        loading={eager ? "eager" : "lazy"}
        decoding="async"
        onLoad={() => setLoaded(true)}
        onError={(e) => {
          const img = e.currentTarget;
          if (img.src !== src && src.startsWith("/")) {
            img.src = src;
          }
          setLoaded(true);
        }}
        className={`h-full w-full ${
          eager ? "" : "transition-opacity duration-200"
        } ${
          isPngCutout
            ? "object-contain p-2"
            : isMenuStudio
              ? "object-contain"
              : "object-cover"
        } ${resolved ? "opacity-100" : "opacity-0"}`}
      />
    </div>
  );
}
