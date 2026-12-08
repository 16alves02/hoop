import { StrictMode } from "react"
import { createRoot, hydrateRoot } from "react-dom/client"
import { BrowserRouter } from "react-router-dom"
import "./styles/index.css"
import "./styles/feedback.css"
import App from "./App"
import ErrorBoundary from "./components/ErrorBoundary"

const container = document.getElementById("root")!
const arvore = (
  <StrictMode>
    <ErrorBoundary>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </ErrorBoundary>
  </StrictMode>
)

// Rotas públicas chegam pré-renderizadas: hidratar em vez de substituir.
if (container.hasChildNodes()) {
  hydrateRoot(container, arvore)
} else {
  createRoot(container).render(arvore)
}
