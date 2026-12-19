/* eslint-disable react-refresh/only-export-components */
import { createContext, useState, useCallback, type ReactNode } from "react"
import Toast from "../components/Toast"

interface ToastMessage {
  id: number
  message: string
  type: "success" | "info" | "error"
  chave?: string
}

interface ToastContextType {
  addToast: (message: string, type?: "success" | "info" | "error", chave?: string) => void
}

export const ToastContext = createContext<ToastContextType>({
  addToast: () => {},
})

let toastId = 0

export const ToastProvider = ({ children }: { children: ReactNode }) => {
  const [toasts, setToasts] = useState<ToastMessage[]>([])

  const addToast = useCallback((message: string, type: "success" | "info" | "error" = "success", chave?: string) => {
    const id = toastId++
    setToasts(prev => {
      // Mesma chave (ex.: mesmo produto) substitui o toast anterior em vez
      // de empilhar, e nunca há mais de dois visíveis ao mesmo tempo.
      const semAnterior = prev.filter(t => !(chave && t.chave === chave) && !(t.message === message && t.type === type))
      return [...semAnterior, { id, message, type, chave }].slice(-2)
    })
  }, [])

  const removeToast = (id: number) => {
    setToasts(prev => prev.filter(t => t.id !== id))
  }

  return (
    <ToastContext.Provider value={{ addToast }}>
      {children}
      <div className="toast-container">
        {toasts.map(toast => (
          <Toast
            key={toast.id}
            message={toast.message}
            type={toast.type}
            onClose={() => removeToast(toast.id)}
          />
        ))}
      </div>
    </ToastContext.Provider>
  )
}
