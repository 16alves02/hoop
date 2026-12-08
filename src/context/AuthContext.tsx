import { useState, useContext, type ReactNode } from "react"
import { AuthContext, validarUserGuardado, type User } from "./AuthContextValue"
import { ToastContext } from "./ToastContext"
import { lerJsonStorage, escreverStorage, removerStorage } from "./storage"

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
