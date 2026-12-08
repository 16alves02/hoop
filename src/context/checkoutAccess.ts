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

export function isValidCheckoutCity(value: string): boolean {
  const cidade = value.trim()
  return cidade.length >= 2 && /^[\\p{L}\\p{M}][\\p{L}\\p{M}\\s.'’\\-0-9]*$/u.test(cidade)
}

export function isCheckoutDelivery(value: unknown): value is CheckoutDelivery {
  if (typeof value !== "object" || value === null) return false

  const delivery = value as Record<string, unknown>
  const camposObrigatorios = ["nome", "email", "morada", "cidade", "codigoPostal", "telefone"]
  if (!camposObrigatorios.every((key) => typeof delivery[key] === "string" && (delivery[key] as string).trim().length > 0)) {
    return false
  }

  const email = (delivery.email as string).trim()
  const morada = (delivery.morada as string).trim()
  const cidade = (delivery.cidade as string).trim()
  const codigoPostal = (delivery.codigoPostal as string).trim()
  const telefone = (delivery.telefone as string).replace(/\s/g, "")

  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    && morada.length >= 5
    && cidade.length >= 2 && /^[\p{L}\p{M}][\p{L}\p{M}\s.'’\-0-9]*$/u.test(cidade)
    && /^\d{4}-\d{3}$/.test(codigoPostal)
    && /^9\d{8}$/.test(telefone)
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
