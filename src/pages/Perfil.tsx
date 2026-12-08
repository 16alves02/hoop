import { useContext, useMemo } from "react"
import { Link, Navigate, useNavigate } from "react-router-dom"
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
    <div className="checkout-page perfil-page">
      <header className="perfil-cabecalho">
        <p className="checkout-eyebrow">HOOP - Conta</p>
        <h1 className="checkout-titulo">A Minha Conta - demonstração</h1>
      </header>

      {/* INFORMAÇÕES DO UTILIZADOR */}
      <div className="checkout-card perfil-cartao">
        <div className="perfil-identidade">
          <span className="perfil-avatar" aria-hidden="true">{user.nome.charAt(0).toUpperCase()}</span>
          <div>
            <h2>Informações Pessoais</h2>
            <p className="perfil-sessao-nota">Sessão de demonstração ativa neste navegador.</p>
          </div>
        </div>

        <dl className="perfil-dados">
          <div className="perfil-dado">
            <dt>Nome:</dt>
            <dd>{user.nome}</dd>
          </div>
          <div className="perfil-dado">
            <dt>Email:</dt>
            <dd>{user.email}</dd>
          </div>
          <div className="perfil-dado">
            <dt>Método de sessão simulada:</dt>
            <dd>{user.provider.charAt(0).toUpperCase() + user.provider.slice(1)}</dd>
          </div>
        </dl>

        <button
          type="button"
          onClick={handleLogout}
          className="checkout-btn perfil-terminar"
        >
          Terminar Sessão
        </button>
      </div>

      {/* HISTÓRICO DE ENCOMENDAS */}
      <div className="checkout-card perfil-cartao perfil-historico">
        <p className="checkout-eyebrow">HOOP - Simulações</p>
        <h2>Histórico de Encomendas</h2>

        {historico === null ? (
          <p role="status" className="perfil-vazio">
            Não foi possível aceder ao histórico neste dispositivo.
          </p>
        ) : historico.length === 0 ? (
          <div className="perfil-vazio">
            <p>
              Ainda não tens encomendas<br />
              Quando concluíres uma simulação, aparecerá aqui
            </p>
            <Link to="/produtos" className="perfil-vazio-btn">
              Explorar produtos
              <span className="checkout-cta-seta" aria-hidden="true">→</span>
            </Link>
          </div>
        ) : (
          <div className="encomendas-lista">
            {historico.map(enc => (
              <div key={enc.id} className="encomenda-item">

                {/* ID + data */}
                <div className="encomenda-identidade">
                  <strong>Encomenda #{enc.id}</strong>
                  <p className="encomenda-data">{enc.data}</p>
                </div>

                {/* Quantidade + total */}
                <div className="encomenda-valores">
                  <p>
                    {enc.itens} item{enc.itens !== 1 ? "s" : ""}
                  </p>
                  <p className="encomenda-total">{formatPreco(enc.total)}</p>
                </div>

                {/* Estado da encomenda */}
                <div className="encomenda-estado">
                  <span className="encomenda-estado-chip">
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
        <p className="perfil-historico-nota">
          São guardadas as {MAX_HISTORICO_ENCOMENDAS} simulações mais recentes desta sessão demonstrativa.
        </p>
      </div>
    </div>
  )
}

export default Perfil;