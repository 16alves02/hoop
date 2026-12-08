import { useContext } from "react"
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

  // Se por algum motivo o contexto não existir, não renderizo nada
  if (!auth) return null

  const { login } = auth

  // Função que simula login com diferentes providers
  // Aqui não há autenticação real, é só para avançar no fluxo da app
  const handleLogin = (provider: "google" | "apple" | "email" | "outlook") => {
    // User fake só para simular login
    const fakeUser = {
      nome: provider === "google" ? "Leonardo Alves" : "Utilizador HOOP",
      email: `user@${provider}.com`,
      provider,
    }

    // Atualiza o contexto e confirma sucesso apenas se a sessão ficou guardada.
    const guardado = login(fakeUser)
    if (guardado) addToast(`Bem-vindo de volta, ${fakeUser.nome}!`, "success")

    // Volta para a página anterior; numa entrada direta em /login não há
    // histórico da app, por isso segue para a conta.
    if (location.key === "default") {
      navigate("/perfil", { replace: true })
    } else {
      navigate(-1)
    }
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

        <div className="auth-painel">
        <p className="checkout-eyebrow">HOOP - Conta</p>
        <h1 className="checkout-titulo">Iniciar Sessão de Demonstração</h1>
        <p className="checkout-nota-demo">Este projeto não autentica contas reais. Os botões criam uma sessão fictícia e tentam guardá-la neste navegador. Se o armazenamento estiver bloqueado, a sessão mantém-se apenas enquanto a página estiver aberta.</p>

        {/* Botões de login rápido com diferentes providers */}
        <div className="checkout-login-options">

          <button type="button" className="checkout-login-btn" onClick={() => handleLogin("google")}>
            <FcGoogle size={22}  aria-hidden="true" /> Continuar com Google
          </button>

          <button type="button" className="checkout-login-btn" onClick={() => handleLogin("apple")}>
            <FaApple size={22}  aria-hidden="true" /> Continuar com Apple
          </button>

          <button type="button" className="checkout-login-btn" onClick={() => handleLogin("outlook")}>
            <FaMicrosoft size={22}  aria-hidden="true" /> Continuar com Outlook
          </button>

          <button type="button" className="checkout-login-btn" onClick={() => handleLogin("email")}>
            <MdEmail size={22} /> Continuar com Email
          </button>

          {/* Link para registo */}
          <p className="checkout-signup-link">
            Não tens conta?{" "}
            <button
              type="button"
              onClick={handleSignup}
              className="checkout-signup-link-button"
            >
              Regista-te aqui
            </button>
          </p>
        </div>
        </div>
      </div>
    </div>
  )
}

export default Login;