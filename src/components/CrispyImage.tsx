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
  if (!src || src.startsWith("drink:")) return src;
  // En producción en Netlify usamos Netlify Image CDN para servir WebP/AVIF liviano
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
  const [loaded, setLoaded] = useState(false);

  if (src.startsWith("drink:")) {
    return <DrinkArt kind={src.replace("drink:", "")} className={className} />;
  }

  const finalSrc = getOptimizedImageUrl(src, width);

  return (
    <div className={`relative overflow-hidden bg-[#1b1b20] ${className}`}>
      {!loaded && <div className="absolute inset-0 skeleton-shimmer" />}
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
        className={`h-full w-full object-cover transition-opacity duration-500 ${
          loaded ? "opacity-100" : "opacity-0"
        }`}
      />
    </div>
  );
}
