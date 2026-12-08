import { useState, useContext } from "react"
import { useLocation, useNavigate } from "react-router-dom"
import { AuthContext } from "../context/AuthContextValue"
import "../styles/SignUp.css"

function Signup() {
  const navigate = useNavigate()
  const location = useLocation()
  const auth = useContext(AuthContext)
  const [form, setForm] = useState({ nome: "", email: "" })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!auth) return

    auth.login({
      nome: form.nome.trim(),
      email: form.email.trim(),
      provider: "email",
    })

    const returnTo = (location.state as { returnTo?: string } | null)?.returnTo
    navigate(returnTo === "/checkout/entrega" ? returnTo : "/", { replace: true })
  }

  return (
    <div className="signup-page">
      <h1>Registo de Demonstração</h1>
      <p role="note">
        Este formulário não cria uma conta real. O nome e o email são guardados
        localmente para simular uma sessão. A HOOP não pede nem guarda palavras-passe;
        não introduzas credenciais reais.
      </p>

      <form onSubmit={handleSubmit} className="signup-form-content">
        <input
          name="nome"
          type="text"
          aria-label="Nome"
          autoComplete="name"
          placeholder="Nome"
          value={form.nome}
          onChange={e => setForm(prev => ({ ...prev, nome: e.target.value }))}
          required
        />

        <input
          name="email"
          type="email"
          aria-label="Email"
          autoComplete="email"
          placeholder="Email"
          value={form.email}
          onChange={e => setForm(prev => ({ ...prev, email: e.target.value }))}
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
