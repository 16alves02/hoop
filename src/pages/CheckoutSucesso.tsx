import { Navigate, useLocation, useNavigate } from "react-router-dom"
import "../styles/Checkout.css"
import { formatPreco } from "../utils/preco"
import { getOrderHistoryStorageKey, isCheckoutSuccessState, validarHistoricoEncomendas } from "../context/checkoutAccess"
import { lerStorage } from "../context/storage"

function CheckoutSucesso() {
  const location = useLocation()
  const navigate = useNavigate()
  const checkoutState: unknown = location.state

  // A página de sucesso só é válida após uma navegação com dados completos.
  if (!isCheckoutSuccessState(checkoutState)) {
    return <Navigate to="/carrinho" replace />
  }

  const { totalPago, entrega, encomendaId } = checkoutState

  // Quando o histórico está legível, a confirmação tem de corresponder a um
  // registo real da simulação; um state forjado não chega.
  if (encomendaId) {
    const leitura = lerStorage(getOrderHistoryStorageKey(entrega.email))
    if (leitura.ok && leitura.value) {
      let registada = false
      try {
        registada = validarHistoricoEncomendas(JSON.parse(leitura.value) as unknown)
          .some(encomenda => encomenda.id === encomendaId)
      } catch {
        registada = false
      }
      if (!registada) return <Navigate to="/carrinho" replace />
    }
  }

  return (
    <div className="checkout-page checkout-sucesso">
      <div className="sucesso-cartao">
        <svg className="sucesso-visto" viewBox="0 0 120 120" aria-hidden="true" focusable="false">
          <circle cx="60" cy="60" r="54" fill="none" stroke="currentColor" strokeWidth="3" opacity="0.35" />
          <circle cx="60" cy="60" r="42" fill="none" stroke="currentColor" strokeWidth="3" />
          <path d="M42 62 L55 75 L80 48" fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <p className="checkout-eyebrow sucesso-eyebrow">HOOP - Etapa 4 de 4</p>
        <h1>Simulação concluída</h1>
        <p className="sucesso-intro">Esta foi apenas uma demonstração académica. Não foi realizada qualquer compra, pagamento ou envio de email.</p>
        {encomendaId && (
          <p className="sucesso-referencia">Referência da simulação: <strong>#{encomendaId}</strong></p>
        )}

        <p className="sucesso-total">
          <span>Total apresentado na simulação</span>
          <strong>{formatPreco(totalPago)}</strong>
        </p>

        {entrega && (
          <section aria-label="Dados introduzidos na demonstração" className="checkout-resumo sucesso-entrega">
            <h2>Dados de entrega introduzidos</h2>
            <p className="sucesso-entrega-nome">{entrega.nome}</p>
            <p>{entrega.codigoPostal} {entrega.cidade}</p>
            <p>A morada completa, o email e o telemóvel não são mostrados aqui por privacidade.</p>
            <p>Estes dados foram apenas transportados durante a demonstração: não foram escritos no armazenamento local nem enviados para qualquer servidor. Apenas o resumo da simulação (data, total e número de itens) ficou no histórico local da conta demonstrativa.</p>
          </section>
        )}

        <div className="sucesso-acoes">
          <button
            type="button"
            className="checkout-btn secondary"
            onClick={() => navigate("/", { replace: true })}
          >
            Voltar à Home
          </button>

          <button
            type="button"
            className="checkout-btn"
            onClick={() => navigate("/perfil")}
          >
            Ver na Minha Conta
            <span className="checkout-cta-seta" aria-hidden="true">→</span>
          </button>
        </div>
      </div>
    </div>
  )
}

export default CheckoutSucesso;
