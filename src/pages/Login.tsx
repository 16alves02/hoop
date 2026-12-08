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
    <div className="checkout-page" style={{ maxWidth: "500px", margin: "4rem auto" }}>
      <div className="checkout-card">
        <h1 className="checkout-titulo">Iniciar Sessão de Demonstração</h1>
        <p>Este projeto não autentica contas reais. Os botões criam uma sessão fictícia e tentam guardá-la neste navegador. Se o armazenamento estiver bloqueado, a sessão mantém-se apenas enquanto a página estiver aberta.</p>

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
  )
}

export default Login;