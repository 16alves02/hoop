import { useState, useContext, useEffect, type ReactNode } from "react"
import { AuthContext, validarUserGuardado, type User } from "./AuthContextValue"
import { ToastContext } from "./ToastContext"
import { lerJsonStorage, escreverStorage, removerStorage } from "./storage"

// Este provider gere uma sessão demonstrativa; não existe autenticação real.
export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const { addToast } = useContext(ToastContext)
  const [leituraInicial] = useState(() => lerJsonStorage("hoop_user", validarUserGuardado, null))
  const [user, setUser] = useState<User | null>(leituraInicial.ok ? leituraInicial.value : null)

  useEffect(() => {
    if (!leituraInicial.ok) {
      addToast("Não foi possível ler a sessão guardada neste dispositivo. A sessão fica apenas enquanto a página estiver aberta.", "error")
    }
  }, [leituraInicial.ok, addToast])

  // Sincroniza a sessão entre separadores: terminar sessão num termina nos outros.
  useEffect(() => {
    const aoMudarStorage = (evento: StorageEvent) => {
      if (evento.key !== "hoop_user") return
      if (evento.newValue === null) {
        setUser(null)
        return
      }
      try {
        setUser(validarUserGuardado(JSON.parse(evento.newValue) as unknown))
      } catch {
        setUser(null)
      }
    }
    window.addEventListener("storage", aoMudarStorage)
    return () => window.removeEventListener("storage", aoMudarStorage)
  }, [])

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
