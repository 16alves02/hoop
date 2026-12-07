const NETLIFY_IMAGE_ENDPOINT = "/.netlify/images"

/**
 * Requests a resized WebP variant through Netlify Image CDN.
 * Leaves external, data, blob, and already-transformed URLs unchanged.
 */
export function optimizeNetlifyImage(
  src: string,
  width = 600,
  quality = 75,
): string {
  if (
    !src ||
    /^(https?:)?\/\//i.test(src) ||
    /^(data|blob):/i.test(src) ||
    src.startsWith(NETLIFY_IMAGE_ENDPOINT)
  ) {
    return src
  }

  const sourcePath = src.startsWith("/") ? src : `/${src}`
  const params = new URLSearchParams({
    url: sourcePath,
    w: String(Math.max(1, Math.round(width))),
    q: String(Math.min(100, Math.max(30, Math.round(quality)))),
    fm: "webp",
  })

  return `${NETLIFY_IMAGE_ENDPOINT}?${params.toString()}`
}
