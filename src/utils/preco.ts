const formatadorEuro = new Intl.NumberFormat("pt-PT", {
  style: "currency",
  currency: "EUR",
})

// Preço no formato português: 319,99 €
export function formatPreco(valor: number): string {
  return formatadorEuro.format(valor)
}

// Percentagem de desconto de uma promoção com preço original, ou null.
export function descontoPercentagem(preco: number, precoOriginal?: number): number | null {
  if (!precoOriginal || precoOriginal <= preco) return null
  return Math.round((1 - preco / precoOriginal) * 100)
}
