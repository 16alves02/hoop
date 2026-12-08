export interface CheckoutDelivery {
  nome: string
  email: string
  morada: string
  cidade: string
  codigoPostal: string
  telefone: string
}

export interface CheckoutSuccessState {
  totalPago: number
  entrega: CheckoutDelivery
}

export interface EncomendaHistorico {
  id: string
  data: string
  total: number
  itens: number
  status: "simulada" | "confirmada" | "enviada" | "entregue"
}

export function getOrderHistoryStorageKey(email: string): string {
  return `hoop_encomendas:${email.trim().toLowerCase()}`
}

export function isCheckoutDelivery(value: unknown): value is CheckoutDelivery {
  if (typeof value !== "object" || value === null) return false

  const delivery = value as Record<string, unknown>
  return ["nome", "email", "morada", "cidade", "codigoPostal", "telefone"]
    .every((key) => {
      const field = delivery[key]
      return typeof field === "string" && field.trim().length > 0
    })
}

export function isCheckoutSuccessState(value: unknown): value is CheckoutSuccessState {
  if (typeof value !== "object" || value === null) return false

  const state = value as Record<string, unknown>
  return typeof state.totalPago === "number"
    && Number.isFinite(state.totalPago)
    && state.totalPago >= 0
    && isCheckoutDelivery(state.entrega)
}

export function validarHistoricoEncomendas(value: unknown): EncomendaHistorico[] {
  if (!Array.isArray(value)) return []

  const estados = ["simulada", "confirmada", "enviada", "entregue"]
  return value.filter((item): item is EncomendaHistorico => {
    if (typeof item !== "object" || item === null) return false
    const encomenda = item as Record<string, unknown>
    return typeof encomenda.id === "string" && encomenda.id.trim().length > 0
      && typeof encomenda.data === "string"
      && typeof encomenda.total === "number" && Number.isFinite(encomenda.total) && encomenda.total >= 0
      && Number.isSafeInteger(encomenda.itens) && (encomenda.itens as number) > 0
      && typeof encomenda.status === "string" && estados.includes(encomenda.status)
  }).slice(0, 10)
}
