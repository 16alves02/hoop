import { useRef, useState, useContext } from "react"
import { validarEmail } from "../context/checkoutValidation"
import { useLocation, useNavigate } from "react-router-dom"
import { AuthContext } from "../context/AuthContextValue"
import "../styles/SignUp.css"

function Signup() {
  const navigate = useNavigate()
  const location = useLocation()
  const auth = useContext(AuthContext)
  const [form, setForm] = useState({ nome: "", email: "" })
  const [erros, setErros] = useState<{ nome?: string; email?: string }>({})
  const nomeRef = useRef<HTMLInputElement>(null)
  const emailRef = useRef<HTMLInputElement>(null)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!auth) return

    const nome = form.nome.trim()
    const email = form.email.trim()
    const novosErros: typeof erros = {}
    if (!nome) novosErros.nome = "Introduz um nome válido."
    if (!validarEmail(email)) novosErros.email = "Introduz um endereço de email válido."
    if (Object.keys(novosErros).length > 0) {
      setErros(novosErros)
      if (novosErros.nome) nomeRef.current?.focus()
      else emailRef.current?.focus()
      return
    }
    setErros({})

    auth.login({ nome, email, provider: "email" })

    const returnTo = (location.state as { returnTo?: string } | null)?.returnTo
    navigate(returnTo === "/checkout/entrega" ? returnTo : "/", { replace: true })
  }

  return (
    <div className="signup-page">
      <h1>Registo de Demonstração</h1>
      <p>
        Este formulário não cria uma conta real. O navegador tenta guardar o nome e o email
        para simular uma sessão; se o armazenamento estiver bloqueado, a sessão mantém-se
        apenas enquanto esta página estiver aberta. A HOOP não pede palavras-passe.
      </p>

      <form onSubmit={handleSubmit} className="signup-form-content" noValidate>
        <label htmlFor="signup-nome">Nome *</label>
        <input
          ref={nomeRef}
          id="signup-nome"
          name="nome"
          type="text"
          autoComplete="name"
          placeholder="Nome"
          value={form.nome}
          onChange={e => { setForm(prev => ({ ...prev, nome: e.target.value })); setErros(prev => ({ ...prev, nome: undefined })) }}
          required
          className={erros.nome ? "error" : ""}
          aria-invalid={Boolean(erros.nome)}
          aria-describedby={erros.nome ? "erro-signup-nome" : undefined}
        />
        {erros.nome && <p id="erro-signup-nome" className="signup-erro" role="alert">{erros.nome}</p>}

        <label htmlFor="signup-email">Email *</label>
        <input
          ref={emailRef}
          id="signup-email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="Email"
          value={form.email}
          onChange={e => { setForm(prev => ({ ...prev, email: e.target.value })); setErros(prev => ({ ...prev, email: undefined })) }}
          required
          className={erros.email ? "error" : ""}
          aria-invalid={Boolean(erros.email)}
          aria-describedby={erros.email ? "erro-signup-email" : undefined}
        />
        {erros.email && <p id="erro-signup-email" className="signup-erro" role="alert">{erros.email}</p>}

        <button type="submit" className="signup-btn">
          Criar sessão de demonstração
        </button>
      </form>
    </div>
  )
}

export default Signup;
