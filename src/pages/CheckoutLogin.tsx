import { useContext } from "react"
import { Navigate, useNavigate } from "react-router-dom"
import { AuthContext } from "../context/AuthContextValue"
import { CarrinhoContext } from "../context/CarrinhoContext"
import "../styles/Checkout.css"
import { FcGoogle } from "react-icons/fc"
import { FaApple } from "react-icons/fa6"
import { MdEmail } from "react-icons/md"
import { FaMicrosoft } from 'react-icons/fa'
import { FaUser, FaCreditCard } from "react-icons/fa6"
import { FaHouse, FaCircleCheck } from "react-icons/fa6"

function CheckoutLogin() {
  const navigate = useNavigate()

  // Puxo o contexto da autenticação para saber se há user e para fazer login
  const auth = useContext(AuthContext)
  const carrinho = useContext(CarrinhoContext)

  // Se por algum motivo o contexto não existir, não renderizo nada
  if (!auth) return null

  // Com sessão ativa, o checkout continua sem trocar de identidade;
  // com o carrinho vazio não há checkout para iniciar.
  if (auth.isAuthenticated) return <Navigate to="/checkout/entrega" replace />
  if (carrinho.itens.length === 0) return <Navigate to="/carrinho" replace />

  // Função simples para simular login com diferentes providers
  // Aqui não há autenticação real, é só para avançar no checkout
  const handleLogin = (provider: "google" | "apple" | "email" | "outlook") => {
    auth.login({
      nome: `Utilizador HOOP (${provider})`,
      email: `user@${provider}.com`,
      provider
    })
    navigate("/checkout/entrega")
  }

  // Caso o utilizador queira criar conta em vez de login rápido
  const handleSignup = () => {
    navigate("/signup", { state: { returnTo: "/checkout/entrega" } })
  }

  return (
    <div className="checkout-page checkout-login">

      {/* Barra de progresso do checkout */}
      <ol className="checkout-progress" aria-label="Etapa 1 de 4: iniciar sessão">
        <li className="checkout-step ativo" aria-current="step"><span className="checkout-step-num" aria-hidden="true">1</span><FaUser aria-hidden="true" /><span className="checkout-step-rotulo">Sessão</span></li>
        <li className="checkout-step"><span className="checkout-step-num" aria-hidden="true">2</span><FaHouse aria-hidden="true" /><span className="checkout-step-rotulo">Entrega</span></li>
        <li className="checkout-step"><span className="checkout-step-num" aria-hidden="true">3</span><FaCreditCard aria-hidden="true" /><span className="checkout-step-rotulo">Pagamento</span></li>
        <li className="checkout-step"><span className="checkout-step-num" aria-hidden="true">4</span><FaCircleCheck aria-hidden="true" /><span className="checkout-step-rotulo">Conclusão</span></li>
      </ol>

      <div className="auth-split">
        <aside className="auth-marca" aria-hidden="true">
          <svg className="auth-campo" viewBox="0 0 320 420" focusable="false">
            <rect x="8" y="8" width="304" height="404" rx="16" fill="none" stroke="currentColor" strokeWidth="2" />
            <line x1="8" y1="210" x2="312" y2="210" stroke="currentColor" strokeWidth="2" />
            <circle cx="160" cy="210" r="52" fill="none" stroke="currentColor" strokeWidth="2" />
            <rect x="105" y="8" width="110" height="120" fill="none" stroke="currentColor" strokeWidth="2" />
            <path d="M105 128 A55 55 0 0 0 215 128" fill="none" stroke="currentColor" strokeWidth="2" />
            <circle cx="160" cy="72" r="16" fill="none" stroke="currentColor" strokeWidth="2" />
            <rect x="105" y="292" width="110" height="120" fill="none" stroke="currentColor" strokeWidth="2" />
            <path d="M105 292 A55 55 0 0 1 215 292" fill="none" stroke="currentColor" strokeWidth="2" />
            <circle cx="160" cy="348" r="16" fill="none" stroke="currentColor" strokeWidth="2" />
          </svg>
          <p className="auth-marca-nome">HOOP</p>
          <p className="auth-marca-frase">Entra em campo para concluir a tua simulação.</p>
        </aside>

        <div className="auth-painel">
      <p className="checkout-eyebrow">Etapa 1 de 4 - Sessão</p>
      <h1 className="checkout-titulo">Inicia Sessão ou Regista-te</h1>
      <p className="checkout-nota-demo">Projeto académico: estas opções criam apenas uma sessão fictícia. Não existe autenticação com Google, Apple, Outlook ou email.</p>

      <div className="checkout-login-content">

        {/* Login rápido com Google */}
        <button type="button" className="checkout-login-btn" onClick={() => handleLogin("google")}>
          <FcGoogle size={22}  aria-hidden="true" /> Continuar com Google
        </button>

        {/* Login rápido com Apple */}
        <button type="button" className="checkout-login-btn" onClick={() => handleLogin("apple")}>
          <FaApple size={22}  aria-hidden="true" /> Continuar com Apple
        </button>

        {/* Login rápido com Outlook */}
        <button type="button" className="checkout-login-btn" onClick={() => handleLogin("outlook")}>
          <FaMicrosoft size={22}  aria-hidden="true" /> Continuar com Outlook
        </button>

        {/* Login rápido com Email */}
        <button type="button" className="checkout-login-btn" onClick={() => handleLogin("email")}>
          <MdEmail size={22} /> Continuar com Email
        </button>

        {/* Link para registo */}
        <p className="checkout-signup-link">
          Não tens conta? <button type="button" className="checkout-signup-link-button" onClick={handleSignup}>Regista-te aqui</button>
        </p>
      </div>
        </div>
      </div>
    </div>
  )
}

export default CheckoutLogin;