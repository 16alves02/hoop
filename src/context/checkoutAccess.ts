import { normalizarTelemovelPortugues, validarEmail } from "./checkoutValidation.ts"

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
  encomendaId?: string
}

// A app só cria registos "simulada"; qualquer outro estado no armazenamento
// não veio desta aplicação e não deve ser apresentado como real.
export interface EncomendaHistorico {
  id: string
  data: string
  total: number
  itens: number
  status: "simulada"
}

export const MAX_HISTORICO_ENCOMENDAS = 50

export function gerarIdEncomenda(agora: number = Date.now()): string {
  // Timestamp em base36 + 6 caracteres aleatórios: o prefixo sozinho repete-se
  // dentro do mesmo dia, por isso a unicidade vem do sufixo aleatório.
  const alfabeto = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ"
  let sufixo = ""
  const aleatorios = new Uint32Array(6)
  if (typeof crypto !== "undefined" && typeof crypto.getRandomValues === "function") {
    crypto.getRandomValues(aleatorios)
  } else {
    for (let i = 0; i < aleatorios.length; i++) aleatorios[i] = Math.floor(Math.random() * 0xffffffff)
  }
  for (const valor of aleatorios) sufixo += alfabeto[valor % alfabeto.length]
  return "ORD-" + agora.toString(36).toUpperCase() + "-" + sufixo
}

export function getOrderHistoryStorageKey(email: string): string {
  return `hoop_encomendas:${email.trim().toLowerCase()}`
}

export function isValidCheckoutCity(value: string): boolean {
  const cidade = value.trim()
  return cidade.length >= 2 && /^[\p{L}\p{M}][\p{L}\p{M}\s.'’0-9-]*$/u.test(cidade)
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
  const telefone = normalizarTelemovelPortugues(delivery.telefone as string)

  return validarEmail(email)
    && morada.length >= 5
    && isValidCheckoutCity(cidade)
    && /^[1-9]\d{3}-\d{3}$/.test(codigoPostal)
    && /^9\d{8}$/.test(telefone)
}

export function isCheckoutSuccessState(value: unknown): value is CheckoutSuccessState {
  if (typeof value !== "object" || value === null) return false

  const state = value as Record<string, unknown>
  return typeof state.totalPago === "number"
    && Number.isFinite(state.totalPago)
    && state.totalPago > 0
    && (state.encomendaId === undefined || (typeof state.encomendaId === "string" && state.encomendaId.trim().length > 0))
    && isCheckoutDelivery(state.entrega)
}

export function validarHistoricoEncomendas(value: unknown): EncomendaHistorico[] {
  if (!Array.isArray(value)) return []

  return value.filter((item): item is EncomendaHistorico => {
    if (typeof item !== "object" || item === null) return false
    const encomenda = item as Record<string, unknown>
    return typeof encomenda.id === "string" && encomenda.id.trim().length > 0
      && typeof encomenda.data === "string" && /^\d{2}\/\d{2}\/\d{4}$/.test(encomenda.data)
      && typeof encomenda.total === "number" && Number.isFinite(encomenda.total) && encomenda.total > 0
      && Number.isSafeInteger(encomenda.itens) && (encomenda.itens as number) > 0
      && encomenda.status === "simulada"
  }).slice(0, MAX_HISTORICO_ENCOMENDAS)
}
