import Image, { type ImageProps } from "next/image";
import { cn } from "@/lib/utils";

/**
 * Responsive image that always fills its parent box.
 * Give the parent a size or aspect ratio (e.g. "relative aspect-square") — the image is
 * resized server-side to the exact width needed (AVIF/WebP) and cropped (cover) or
 * letterboxed (contain) to fit, whatever the original upload size.
 */
type Props = Omit<ImageProps, "src" | "fill" | "width" | "height"> & {
  src?: string | null;
  fit?: "cover" | "contain";
  /** CSS sizes hint, e.g. "(min-width:1024px) 25vw, 50vw" */
  sizes?: string;
};

const isVector = (s: string) => s.startsWith("/api/mockup") || s.endsWith(".svg") || s.startsWith("data:");

export default function Img({ src, alt, fit = "cover", sizes = "100vw", className, ...rest }: Props) {
  const url = src || "/placeholder.svg";
  return (
    <Image
      src={url}
      alt={alt}
      fill
      sizes={sizes}
      unoptimized={isVector(url)}
      className={cn(fit === "cover" ? "object-cover" : "object-contain", className)}
      {...rest}
    />
  );
}
