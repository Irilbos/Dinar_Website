import Image from "next/image";
import { cn } from "@/lib/utils";

type PhotoProps = {
  src?: string | null;
  alt: string;
  ratio?: string;
  className?: string;
  imageClassName?: string;
  sizes?: string;
  priority?: boolean;
};

function resolveSource(src: string): string {
  if (src.startsWith("/") || src.startsWith("http")) return src;
  return `/images/${src}`;
}

export function Photo({
  src,
  alt,
  ratio = "4 / 5",
  className,
  imageClassName,
  sizes = "(min-width: 1024px) 50vw, 100vw",
  priority = false,
}: PhotoProps) {
  return (
    <div
      className={cn("photo", className)}
      style={{ aspectRatio: ratio }}
    >
      {src ? (
        <Image
          src={resolveSource(src)}
          alt={alt}
          fill
          sizes={sizes}
          priority={priority}
          className={cn("photo__image", imageClassName)}
        />
      ) : (
        <div
          className="photo__placeholder"
          role="img"
          aria-label={`${alt}. Foto segera hadir.`}
        >
          <span className="photo__monogram" aria-hidden="true">
            D
          </span>
          <span className="photo__placeholder-text">Foto segera hadir</span>
        </div>
      )}
    </div>
  );
}
