const DEFAULT_RESPONSIVE_WIDTHS = [240, 360, 480, 640]

export function optimizedImageUrl(src: string, width: number, quality = 72, format: "webp" | "avif" | "jpg" = "webp"): string {
  if (!src.startsWith("/") || src.startsWith("//")) return src

  return `/.netlify/images?url=${encodeURIComponent(src)}&w=${width}&q=${quality}&fm=${format}`
}

export function responsiveImageSrcSet(
  src: string,
  widths: number[] = DEFAULT_RESPONSIVE_WIDTHS,
  quality = 72,
  format: "webp" | "avif" | "jpg" = "webp",
): string {
  if (!src.startsWith("/") || src.startsWith("//")) return ""

  return widths
    .map(width => `${optimizedImageUrl(src, width, quality, format)} ${width}w`)
    .join(", ")
}

export { DEFAULT_RESPONSIVE_WIDTHS }
