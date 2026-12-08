import { useState } from "react"
import type { ImgHTMLAttributes, SyntheticEvent } from "react"
import { DEFAULT_RESPONSIVE_WIDTHS, optimizedImageUrl, responsiveImageSrcSet } from "../utils/imageCdn"

type OptimizedImageProps = Omit<ImgHTMLAttributes<HTMLImageElement>, "src" | "srcSet"> & {
  src: string
  widths?: number[]
  quality?: number
}

function OptimizedImage({
  src,
  widths = DEFAULT_RESPONSIVE_WIDTHS,
  quality = 72,
  sizes = "(max-width: 480px) 46vw, (max-width: 768px) 45vw, (max-width: 1200px) 30vw, 22vw",
  onError,
  ...imageProps
}: OptimizedImageProps) {
  const [fallback, setFallback] = useState({ src, useOriginal: false })
  const useOriginal = fallback.src === src && fallback.useOriginal
  const isLocalImage = src.startsWith("/") && !src.startsWith("//")
  const useCdn = isLocalImage && !useOriginal
  const fallbackWidth = widths[widths.length - 1] ?? 640

  const handleError = (event: SyntheticEvent<HTMLImageElement>) => {
    if (useCdn) {
      setFallback({ src, useOriginal: true })
      return
    }

    onError?.(event)
  }

  const imagem = (
    <img
      {...imageProps}
      src={useCdn ? optimizedImageUrl(src, fallbackWidth, quality) : src}
      srcSet={useCdn ? responsiveImageSrcSet(src, widths, quality) : undefined}
      sizes={useCdn ? sizes : undefined}
      onError={handleError}
    />
  )

  if (!useCdn) return imagem

  // AVIF primeiro (mais leve); o <img> WebP é o fallback para browsers sem AVIF.
  return (
    <picture>
      <source type="image/avif" srcSet={responsiveImageSrcSet(src, widths, quality, "avif")} sizes={sizes} />
      {imagem}
    </picture>
  )
}

export default OptimizedImage
