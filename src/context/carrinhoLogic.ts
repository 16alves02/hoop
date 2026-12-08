import type { Produto } from "../data/produtos"

export interface ItemCarrinho extends Produto {
  quantidade: number
  tamanho?: string
}

export function adicionarItemCarrinho(
  itens: ItemCarrinho[],
  produto: Produto,
  tamanho?: string,
): ItemCarrinho[] {
  const produtoExigeTamanho = Array.isArray(produto.tamanhos) && produto.tamanhos.length > 0
  if (produtoExigeTamanho && (typeof tamanho !== "string" || !produto.tamanhos!.includes(tamanho))) return itens
  if (!produtoExigeTamanho && tamanho !== undefined) return itens

  const existente = itens.find(item => item.id === produto.id && item.tamanho === tamanho)

  if (existente) {
    if (existente.quantidade >= 99) return itens
    return itens.map(item =>
      item.id === produto.id && item.tamanho === tamanho
        ? { ...item, quantidade: Math.min(item.quantidade + 1, 99) }
        : item,
    )
  }

  return [...itens, { ...produto, quantidade: 1, tamanho }]
}

export function removerItemCarrinho(itens: ItemCarrinho[], id: number, tamanho?: string) {
  return itens.filter(item => !(item.id === id && item.tamanho === tamanho))
}

export function atualizarQuantidadeCarrinho(
  itens: ItemCarrinho[],
  id: number,
  quantidade: number,
  tamanho?: string,
) {
  if (!Number.isSafeInteger(quantidade) || quantidade < 1 || quantidade > 99) return itens

  return itens.map(item =>
    item.id === id && item.tamanho === tamanho ? { ...item, quantidade } : item,
  )
}

export function contarItensCarrinho(itens: ItemCarrinho[]) {
  return itens.reduce((total, item) => total + item.quantidade, 0)
}

export function validarCarrinhoGuardado(value: unknown, produtosDisponiveis: readonly Produto[]): ItemCarrinho[] {
  if (!Array.isArray(value)) return []

  const catalogo = new Map(produtosDisponiveis.map(produto => [produto.id, produto]))
  const itensValidados: ItemCarrinho[] = []

  for (const item of value) {
    if (item === null || typeof item !== "object") continue

    const guardado = item as Record<string, unknown>
    if (!Number.isSafeInteger(guardado.id) || !Number.isSafeInteger(guardado.quantidade)) continue
    if (typeof guardado.quantidade !== "number" || guardado.quantidade < 1 || guardado.quantidade > 99) continue

    const produto = catalogo.get(guardado.id as number)
    if (!produto) continue

    const tamanho = guardado.tamanho
    const produtoExigeTamanho = Array.isArray(produto.tamanhos) && produto.tamanhos.length > 0
    if (produtoExigeTamanho && (typeof tamanho !== "string" || !produto.tamanhos!.includes(tamanho))) continue
    if (!produtoExigeTamanho && tamanho !== undefined) continue

    const existente = itensValidados.find(item => item.id === produto.id && item.tamanho === tamanho)
    if (existente) {
      existente.quantidade = Math.min(existente.quantidade + guardado.quantidade, 99)
      continue
    }

    itensValidados.push({
      ...produto,
      quantidade: guardado.quantidade as number,
      ...(typeof tamanho === "string" ? { tamanho } : {}),
    })
  }

  return itensValidados
}

// Forma mínima guardada no armazenamento: o resto é reconstruído do catálogo.
export function serializarCarrinho(itens: ItemCarrinho[]): string {
  return JSON.stringify(itens.map(item =>
    item.tamanho === undefined
      ? { id: item.id, quantidade: item.quantidade }
      : { id: item.id, quantidade: item.quantidade, tamanho: item.tamanho },
  ))
}
