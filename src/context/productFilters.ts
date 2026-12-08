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
