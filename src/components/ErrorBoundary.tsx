import { Component, type ReactNode } from "react"

interface ErrorBoundaryProps {
  children: ReactNode
}

interface ErrorBoundaryState {
  comErro: boolean
}

// Rede de segurança para erros de renderização e chunks preguiçosos que
// falham (por exemplo, um deploy novo enquanto a página está aberta).
class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { comErro: false }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { comErro: true }
  }

  render() {
    if (!this.state.comErro) return this.props.children
    return (
      <main className="erro-global">
        <h1>Algo correu mal</h1>
        <p>Não foi possível carregar esta página. Recarrega para tentares novamente.</p>
        <button type="button" className="erro-global-botao" onClick={() => window.location.reload()}>
          Recarregar a página
        </button>
      </main>
    )
  }
}

export default ErrorBoundary
