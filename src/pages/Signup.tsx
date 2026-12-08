import { useState, useContext } from "react"
import { useLocation, useNavigate } from "react-router-dom"
import { AuthContext } from "../context/AuthContextValue"
import "../styles/SignUp.css"

function Signup() {
  const navigate = useNavigate()
  const location = useLocation()
  const auth = useContext(AuthContext)
  const [form, setForm] = useState({ nome: "", email: "" })
  const [formError, setFormError] = useState("")

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!auth) return

    const nome = form.nome.trim()
    const email = form.email.trim()
    if (!nome) {
      setFormError("Introduz um nome válido.")
      return
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setFormError("Introduz um endereço de email válido.")
      return
    }
    setFormError("")

    auth.login({ nome, email, provider: "email" })

    const returnTo = (location.state as { returnTo?: string } | null)?.returnTo
    navigate(returnTo === "/checkout/entrega" ? returnTo : "/", { replace: true })
  }

  return (
    <div className="signup-page">
      <h1>Registo de Demonstração</h1>
      <p role="note">
        Este formulário não cria uma conta real. O navegador tenta guardar o nome e o email
        para simular uma sessão; se o armazenamento estiver bloqueado, a sessão mantém-se
        apenas enquanto esta página estiver aberta. A HOOP não pede palavras-passe.
      </p>

      <form onSubmit={handleSubmit} className="signup-form-content">
        {formError && <p className="error-message" role="alert">{formError}</p>}
        <label htmlFor="signup-nome">Nome</label>
        <input
          id="signup-nome"
          name="nome"
          type="text"
          aria-label="Nome"
          autoComplete="name"
          placeholder="Nome"
          value={form.nome}
          onChange={e => { setForm(prev => ({ ...prev, nome: e.target.value })); setFormError("") }}
          required
        />

        <label htmlFor="signup-email">Email</label>
        <input
          id="signup-email"
          name="email"
          type="email"
          aria-label="Email"
          autoComplete="email"
          placeholder="Email"
          value={form.email}
          onChange={e => { setForm(prev => ({ ...prev, email: e.target.value })); setFormError("") }}
          required
        />

        <button type="submit" className="signup-btn">
          Criar sessão de demonstração
        </button>
      </form>
    </div>
  )
}

export default Signup;
