import { createContext } from "react"
import { validarEmail } from "./checkoutValidation.ts"

// Aqui defino os tipos base do sistema de autenticação
// Separei isto do AuthProvider porque assim mantenho o código mais limpo
// e evito aquelas regras chatas do ESLint sobre hot-reload e ficheiros misturados

export interface User {
  nome: string
  email: string
  provider: "google" | "apple" | "email" | "outlook" // só permito estes providers para manter tudo controlado
}

interface AuthContextType {
  // Estado atual do utilizador, se for null significa que não está autenticado
  user: User | null

  // Função para fazer login, recebe um user e guarda-o no contexto
  login: (user: User) => boolean

  // Função para fazer logout, limpa o estado e o localStorage
  logout: () => boolean

  // Booleano simples para saber rapidamente se há alguém autenticado
  isAuthenticated: boolean
}

// Crio o contexto aqui para ser usado em qualquer parte da app
// Começa como undefined porque só fica válido dentro do AuthProvider
export const AuthContext = createContext<AuthContextType | undefined>(undefined)

export type { AuthContextType }

export function validarUserGuardado(value: unknown): User | null {
  if (typeof value !== "object" || value === null) return null

  const user = value as Record<string, unknown>
  const providers = ["google", "apple", "email", "outlook"]
  if (
    typeof user.nome !== "string" || !user.nome.trim()
    || typeof user.email !== "string" || !validarEmail(user.email)
    || typeof user.provider !== "string" || !providers.includes(user.provider)
  ) return null

  return {
    nome: user.nome.trim(),
    email: user.email.trim().toLowerCase(),
    provider: user.provider as User["provider"],
  }
}

