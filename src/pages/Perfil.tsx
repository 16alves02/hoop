import { useContext, useMemo } from "react"
import { Navigate, useNavigate } from "react-router-dom"
import { AuthContext } from "../context/AuthContextValue"
import { ToastContext } from "../context/ToastContext"
import { CarrinhoContext } from "../context/CarrinhoContext"
import { FavoritosContext } from "../context/FavoritosContext"
import { MAX_HISTORICO_ENCOMENDAS } from "../context/checkoutAccess"
import { getOrderHistoryStorageKey, validarHistoricoEncomendas } from "../context/checkoutAccess"
import { lerJsonStorage } from "../context/storage"
import "../styles/Checkout.css"
import { formatPreco } from "../utils/preco"

function Perfil() {
  const navigate = useNavigate()

  // Puxo o contexto da autenticação para saber o user atual
  const auth = useContext(AuthContext)

  // Toasts para feedback rápido
  const { addToast } = useContext(ToastContext)
  const { limparCarrinho } = useContext(CarrinhoContext)
  const { limparFavoritos } = useContext(FavoritosContext)

  const emailAtual = auth?.user?.email ?? ""
  const resultadoHistorico = useMemo(
    () => lerJsonStorage(getOrderHistoryStorageKey(emailAtual), validarHistoricoEncomendas, []),
    [emailAtual],
  )

  // Se o user não estiver autenticado, mando-o para a home.
  if (!auth?.isAuthenticated || !auth.user) {
    return <Navigate to="/" replace />
  }

  const { user, logout } = auth
  const historico = resultadoHistorico.ok ? resultadoHistorico.value : null

  // Terminar sessão: o carrinho, os favoritos e o rascunho de entrega são
  // limpos para a próxima sessão demonstrativa não os herdar. O histórico
  // de simulações fica associado ao email e reaparece ao voltar a entrar.
  const handleLogout = () => {
    limparCarrinho()
    limparFavoritos()
    try {
      window.sessionStorage.removeItem("hoop_checkout_entrega_rascunho")
    } catch {
      // O rascunho desaparece ao fechar o separador.
    }
    const dadosRemovidos = logout()
    if (dadosRemovidos) {
      addToast("Sessão terminada com sucesso", "info")
    }
    navigate("/")
  }

  // A app só cria registos "simulada"; não há estados de envio reais.

  return (
    <div className="checkout-page" style={{ maxWidth: "900px", margin: "0 auto" }}>
      <h1 className="checkout-titulo">A Minha Conta - demonstração</h1>

      {/* INFORMAÇÕES DO UTILIZADOR */}
      <div className="checkout-card">
        <h2>Informações Pessoais</h2>

        <div style={{ margin: "1.5rem 0", lineHeight: "1.8" }}>
          <p><strong>Nome:</strong> {user.nome}</p>
          <p><strong>Email:</strong> {user.email}</p>
          <p>
            <strong>Método de sessão simulada:</strong>{" "}
            {user.provider.charAt(0).toUpperCase() + user.provider.slice(1)}
          </p>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="checkout-btn"
          style={{ background: "#e53935" }}
        >
          Terminar Sessão
        </button>
      </div>

      {/* HISTÓRICO DE ENCOMENDAS */}
      <div className="checkout-card" style={{ marginTop: "2rem" }}>
        <h2>Histórico de Encomendas</h2>

        {historico === null ? (
          <p role="status" style={{ textAlign: "center", padding: "2rem", color: "#aaa" }}>
            Não foi possível aceder ao histórico neste dispositivo.
          </p>
        ) : historico.length === 0 ? (
          <p style={{ textAlign: "center", padding: "2rem", color: "#aaa" }}>
            Ainda não tens encomendas<br />
            Quando concluíres uma simulação, aparecerá aqui
          </p>
        ) : (
          <div className="encomendas-lista">
            {historico.map(enc => (
              <div key={enc.id} className="encomenda-item">

                {/* ID + data */}
                <div>
                  <strong>Encomenda #{enc.id.slice(0, 8)}</strong>
                  <p style={{ color: "#888", fontSize: "0.9rem" }}>{enc.data}</p>
                </div>

                {/* Quantidade + total */}
                <div style={{ textAlign: "right" }}>
                  <p>
                    {enc.itens} item{enc.itens !== 1 ? "s" : ""}
                  </p>
                  <p style={{ fontWeight: "bold" }}>{formatPreco(enc.total)}</p>
                </div>

                {/* Estado da encomenda */}
                <div style={{ textAlign: "center" }}>
                  <span
                    style={{
                      background: "#666",
                      color: "white",
                      padding: "0.4rem 0.8rem",
                      borderRadius: "20px",
                      fontSize: "0.85rem",
                      textTransform: "capitalize"
                    }}
                  >
                    {enc.status}
                  </span>
                </div>

                {/* Botão de detalhes (simulado) */}
                <button
                  type="button"
                  className="ver-encomenda-btn"
                  onClick={() => addToast(`Simulação ${enc.id}: ${enc.itens} item(ns), ${formatPreco(enc.total)}, em ${enc.data}.`, "info")}
                >
                  Ver Encomenda
                </button>

              </div>
            ))}
          </div>
        )}
        <p style={{ color: "#888", fontSize: "0.85rem", marginTop: "1rem" }}>
          São guardadas as {MAX_HISTORICO_ENCOMENDAS} simulações mais recentes desta sessão demonstrativa.
        </p>
      </div>
    </div>
  )
}

export default Perfil;