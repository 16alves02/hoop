export interface ProductFilterFlags {
  tipo: string
  novidade?: boolean
  promocao?: boolean
}

export function getAvailableProductTypes(products: readonly Pick<ProductFilterFlags, "tipo">[]): string[] {
  return ["todos", ...new Set(products.map(product => product.tipo).filter(Boolean))]
}

export function matchesProductType(product: Pick<ProductFilterFlags, "tipo">, selectedType: string): boolean {
  return selectedType === "todos" || product.tipo === selectedType
}

export function isNewProduct(product: Pick<ProductFilterFlags, "novidade">): boolean {
  return product.novidade === true
}

export function isPromotionalProduct(product: Pick<ProductFilterFlags, "promocao">): boolean {
  return product.promocao === true
}

export function matchesPriceRange(price: number, range: string): boolean {
  if (!Number.isFinite(price) || price < 0) return false
  switch (range) {
    case "0-50": return price <= 50
    case "50-100": return price > 50 && price <= 100
    case "100-200": return price > 100 && price <= 200
    case "200+": return price > 200
    default: return false
  }
}
