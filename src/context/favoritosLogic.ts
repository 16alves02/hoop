import { produtos, type Produto } from "../data/produtos"

export function adicionarAosFavoritos(favoritos: Produto[], produto: Produto) {
  return favoritos.some(item => item.id === produto.id)
    ? favoritos
    : [...favoritos, produto]
}

export function removerDosFavoritos(favoritos: Produto[], id: number) {
  return favoritos.filter(item => item.id !== id)
}

export function validarFavoritosGuardados(value: unknown): Produto[] {
  if (!Array.isArray(value)) return []

  const ids = new Set<number>()
  const catalogo = new Map(produtos.map(produto => [produto.id, produto]))

  for (const item of value) {
    if (item === null || typeof item !== "object") continue
    const id = (item as Record<string, unknown>).id
    if (Number.isSafeInteger(id) && catalogo.has(id as number)) ids.add(id as number)
  }

  return produtos.filter(produto => ids.has(produto.id))
}
