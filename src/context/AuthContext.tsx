import { useState, useContext, type ReactNode } from "react"
import { AuthContext, type User } from "./AuthContextValue"
import { ToastContext } from "./ToastContext"
import { lerJsonStorage, escreverStorage, removerStorage } from "./storage"

function validarUserGuardado(value: unknown): User | null {
  if (typeof value !== "object" || value === null) return null

  const user = value as Record<string, unknown>
  const providers = ["google", "apple", "email", "outlook"]
  if (
    typeof user.nome !== "string" || !user.nome.trim()
    || typeof user.email !== "string" || !user.email.trim()
    || typeof user.provider !== "string" || !providers.includes(user.provider)
  ) return null

  return {
    nome: user.nome,
    email: user.email,
    provider: user.provider as User["provider"],
  }
}

// Este provider gere uma sessão demonstrativa; não existe autenticação real.
export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const { addToast } = useContext(ToastContext)
  const [user, setUser] = useState<User | null>(() => {
    const resultado = lerJsonStorage("hoop_user", validarUserGuardado, null)
    return resultado.ok ? resultado.value : null
  })

  const login = (novoUser: User): boolean => {
    setUser(novoUser)
    const guardado = escreverStorage("hoop_user", JSON.stringify(novoUser))
    if (!guardado) {
      addToast("A sessão está ativa apenas nesta página: não foi possível guardá-la neste dispositivo.", "error")
    }
    return guardado
  }

  const logout = (): boolean => {
    setUser(null)
    const removido = removerStorage("hoop_user")
    if (!removido) {
      addToast("A sessão terminou nesta página, mas o dispositivo não permitiu limpar os dados guardados. Poderá voltar a aparecer ao recarregar.", "error")
    }
    return removido
  }

  return (
    <AuthContext.Provider value={{ user, login, logout, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  )
}
