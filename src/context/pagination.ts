export type PaginationItem = number | "ellipsis"

/**
 * Returns a compact, unique page sequence with stable first/last-page access.
 * The current page is clamped so malformed URL state cannot create duplicates.
 */
export function getPaginationItems(totalPages: number, currentPage: number): PaginationItem[] {
  const total = Number.isFinite(totalPages) ? Math.max(0, Math.floor(totalPages)) : 0
  if (total <= 7) return Array.from({ length: total }, (_, index) => index + 1)

  const current = Number.isFinite(currentPage)
    ? Math.min(total, Math.max(1, Math.floor(currentPage)))
    : 1

  if (current <= 4) return [1, 2, 3, 4, 5, "ellipsis", total]
  if (current >= total - 3) {
    return [1, "ellipsis", total - 4, total - 3, total - 2, total - 1, total]
  }

  return [1, "ellipsis", current - 1, current, current + 1, "ellipsis", total]
}
