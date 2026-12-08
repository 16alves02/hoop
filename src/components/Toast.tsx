import { useEffect, useRef } from "react"

interface ToastProps {
  message: string
  type: "success" | "info" | "error"
  onClose: () => void
}

// Componente simples para mostrar notificações rápidas no ecrã
// A ideia é aparecer, ficar uns segundos e desaparecer sozinho
// Uso isto para feedback rápido quando o utilizador faz alguma ação (ex: adicionar ao carrinho)
export default function Toast({ message, type, onClose }: ToastProps) {
  const toastRef = useRef<HTMLDivElement>(null)
  const timerRef = useRef<number | undefined>(undefined)
  const onCloseRef = useRef(onClose)

  useEffect(() => {
    onCloseRef.current = onClose
  }, [onClose])

  // Erros ficam mais tempo; o timer pausa com hover/foco e nunca remove
  // um toast que contenha o foco atual.
  useEffect(() => {
    const duracao = type === "error" ? 10000 : 4500

    const agendar = (ms: number) => {
      window.clearTimeout(timerRef.current)
      timerRef.current = window.setTimeout(() => {
        if (toastRef.current?.contains(document.activeElement)) {
          agendar(2000)
          return
        }
        onCloseRef.current()
      }, ms)
    }

    agendar(duracao)

    const elemento = toastRef.current
    const pausar = () => window.clearTimeout(timerRef.current)
    const retomar = () => agendar(duracao)
    elemento?.addEventListener("mouseenter", pausar)
    elemento?.addEventListener("mouseleave", retomar)
    elemento?.addEventListener("focusin", pausar)
    elemento?.addEventListener("focusout", retomar)

    return () => {
      window.clearTimeout(timerRef.current)
      elemento?.removeEventListener("mouseenter", pausar)
      elemento?.removeEventListener("mouseleave", retomar)
      elemento?.removeEventListener("focusin", pausar)
      elemento?.removeEventListener("focusout", retomar)
    }
  }, [type])

  const icone = type === "success" ? "✓" : type === "error" ? "!" : "i"

  return (
    // A classe muda conforme o tipo de toast, para aplicar cores diferentes
    <div ref={toastRef} className={`toast toast-${type}`} role={type === "error" ? "alert" : "status"}>
      <span className="toast-icon" aria-hidden="true">{icone}</span>
      <span className="toast-message">{message}</span>

      {/* Botão para fechar o toast manualmente */}
      <button type="button" onClick={onClose} className="toast-close" aria-label="Fechar notificação">×</button>
    </div>
  )
}
