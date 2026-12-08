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

  // Quando o toast aparece, começo logo um timer para o fechar automaticamente.
  // A referência evita reiniciar o timer quando o pai volta a renderizar.
  const onCloseRef = useRef(onClose)

  useEffect(() => {
    onCloseRef.current = onClose
  }, [onClose])

  useEffect(() => {
    const timer = setTimeout(() => {
      onCloseRef.current()
    }, 3000)

    return () => clearTimeout(timer)
  }, [])

  return (
    // A classe muda conforme o tipo de toast, para aplicar cores diferentes
    <div className={`toast toast-${type}`} role={type === "error" ? "alert" : "status"}>
      <span>{message}</span>

      {/* Botão para fechar o toast manualmente */}
      <button type="button" onClick={onClose} className="toast-close" aria-label="Fechar notificação">×</button>
    </div>
  )
}