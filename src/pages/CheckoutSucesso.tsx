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
      <h1>Simulação concluída</h1>
      <p>Esta foi apenas uma demonstração académica. Não foi realizada qualquer compra, pagamento ou envio de email.</p>
      {encomendaId && (
        <p>Referência da simulação: <strong>#{encomendaId}</strong></p>
      )}

      {entrega && (
        <section aria-label="Dados introduzidos na demonstração" className="checkout-resumo">
          <h2>Dados de entrega introduzidos</h2>
          <p>{entrega.nome}</p>
          <p>{entrega.codigoPostal} {entrega.cidade}</p>
          <p>A morada completa, o email e o telemóvel não são mostrados aqui por privacidade.</p>
          <p>Estes dados foram apenas transportados durante a demonstração: não foram escritos no armazenamento local nem enviados para qualquer servidor. Apenas o resumo da simulação (data, total e número de itens) ficou no histórico local da conta demonstrativa.</p>
        </section>
      )}

      <p style={{ fontSize: "1.2rem", margin: "1.5rem 0" }}>
        Total apresentado na simulação: <strong>{formatPreco(totalPago)}</strong>
      </p>

      <button
        type="button"
        className="checkout-btn"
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
      </button>
    </div>
  )
}

export default CheckoutSucesso;
