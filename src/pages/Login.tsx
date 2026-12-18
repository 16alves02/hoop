import { useContext, useState } from "react"
import { useLocation, useNavigate } from "react-router-dom"
import { AuthContext } from "../context/AuthContextValue"
import { ToastContext } from "../context/ToastContext"
import "../styles/Checkout.css"
import { FcGoogle } from "react-icons/fc"
import { FaApple } from "react-icons/fa6"
import { MdEmail } from "react-icons/md"
import { FaMicrosoft } from "react-icons/fa6"

function Login() {
  const navigate = useNavigate()
  const location = useLocation()

  // Puxo o contexto da autenticação para fazer login
  const auth = useContext(AuthContext)

  // Toasts para feedback rápido ao utilizador
  const { addToast } = useContext(ToastContext)
  const [aEntrar, setAEntrar] = useState<string | null>(null)

  // Se por algum motivo o contexto não existir, não renderizo nada
  if (!auth) return null

  const { login } = auth

  // Função que simula login com diferentes providers
  // Aqui não há autenticação real, é só para avançar no fluxo da app
  const handleLogin = (provider: "google" | "apple" | "email" | "outlook") => {
    if (aEntrar) return
    setAEntrar(provider)

    // User fake só para simular login
    const fakeUser = {
      nome: provider === "google" ? "Leonardo Alves" : "Utilizador HOOP",
      email: `user@${provider}.com`,
      provider,
    }

    // Pequena espera para o estado de carregamento ser percetivel;
    // a sessao e demonstrativa e fica guardada neste navegador.
    window.setTimeout(() => {
      const guardado = login(fakeUser)
      if (guardado) addToast(`Bem-vindo de volta, ${fakeUser.nome}!`, "success")
      if (location.key === "default") {
        navigate("/perfil", { replace: true })
      } else {
        navigate(-1)
      }
    }, 450)
  }

  // Se o utilizador quiser criar conta em vez de login rápido
  const handleSignup = () => {
    navigate("/signup")
  }

  return (
    <div className="checkout-page auth-page">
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
          <p className="auth-marca-frase">Entra em campo. A tua conta de demonstração espera por ti.</p>
        </aside>

        <div className="auth-painel login-painel">
        <p className="checkout-eyebrow">HOOP - Conta</p>
        <h1 className="checkout-titulo">A tua conta HOOP</h1>
        <p className="login-demo-badge">Sessão de demonstração</p>
        <p className="login-explicacao">
          Esta loja é um projeto académico e não autentica contas reais.
          Entra com um toque para explorares favoritos, carrinho e checkout
          de teste. Nenhuma palavra-passe é pedida.
        </p>

        <button
          type="button"
          className="login-btn-principal"
          onClick={() => handleLogin("email")}
          disabled={Boolean(aEntrar)}
          aria-busy={aEntrar === "email"}
        >
          {aEntrar === "email" ? <span className="login-spinner" aria-hidden="true" /> : <MdEmail size={22} aria-hidden="true" />}
          {aEntrar === "email" ? "A entrar..." : "Entrar na demonstração"}
        </button>

        <p className="login-divisor" aria-hidden="true"><span>ou continua com</span></p>

        <div className="login-providers">
          <button type="button" className="checkout-login-btn login-provider" onClick={() => handleLogin("google")} disabled={Boolean(aEntrar)} aria-busy={aEntrar === "google"}>
            {aEntrar === "google" ? <span className="login-spinner" aria-hidden="true" /> : <FcGoogle size={22} aria-hidden="true" />} Google
          </button>
          <button type="button" className="checkout-login-btn login-provider" onClick={() => handleLogin("apple")} disabled={Boolean(aEntrar)} aria-busy={aEntrar === "apple"}>
            {aEntrar === "apple" ? <span className="login-spinner" aria-hidden="true" /> : <FaApple size={22} aria-hidden="true" />} Apple
          </button>
          <button type="button" className="checkout-login-btn login-provider" onClick={() => handleLogin("outlook")} disabled={Boolean(aEntrar)} aria-busy={aEntrar === "outlook"}>
            {aEntrar === "outlook" ? <span className="login-spinner" aria-hidden="true" /> : <FaMicrosoft size={22} aria-hidden="true" />} Outlook
          </button>
        </div>

        <p className="login-nota">
          A sessão fica guardada apenas neste navegador. Se o armazenamento
          estiver bloqueado, mantém-se só enquanto a página estiver aberta.
        </p>

        <p className="checkout-signup-link">
          Preferes usar o teu nome?{" "}
          <button type="button" onClick={handleSignup} className="checkout-signup-link-button">
            Criar registo de demonstração
          </button>
        </p>
        </div>
      </div>
    </div>
  )
}

export default Login;