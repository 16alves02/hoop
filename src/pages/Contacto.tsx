import { useRef, useState, useContext } from "react"
import { validarEmail } from "../context/checkoutValidation"
import { ToastContext } from "../context/ToastContext"
import "../styles/Contacto.css"

function Contacto() {
  // Puxo o contexto dos toasts para mostrar feedback ao utilizador
  const { addToast } = useContext(ToastContext)

  // Estado simples para guardar os valores do formulário
  const [formData, setFormData] = useState({ nome: "", email: "", mensagem: "" })

  // Estado para mostrar o resultado da simulação, sem alegar envio real
  const [simulacaoConcluida, setSimulacaoConcluida] = useState(false)
  const [erros, setErros] = useState<{ nome?: string; email?: string; mensagem?: string }>({})
  const nomeRef = useRef<HTMLInputElement>(null)
  const emailRef = useRef<HTMLInputElement>(null)
  const mensagemRef = useRef<HTMLTextAreaElement>(null)

  // Atualiza o estado sempre que o utilizador escreve num campo
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
    setErros(prev => ({ ...prev, [e.target.name]: undefined }))
    setSimulacaoConcluida(false)
  }

  // Quando o utilizador pede para simular a submissão
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    // Validar valores normalizados, não apenas strings que podem conter espaços.
    const nome = formData.nome.trim()
    const email = formData.email.trim()
    const mensagem = formData.mensagem.trim()

    const novosErros: typeof erros = {}
    if (!nome) novosErros.nome = "Introduz o teu nome."
    if (!email) novosErros.email = "Introduz o teu email."
    else if (!validarEmail(email)) novosErros.email = "Introduz um endereço de email válido."
    if (!mensagem) novosErros.mensagem = "Escreve uma mensagem."

    if (Object.keys(novosErros).length > 0) {
      setErros(novosErros)
      if (novosErros.nome) nomeRef.current?.focus()
      else if (novosErros.email) emailRef.current?.focus()
      else mensagemRef.current?.focus()
      return
    }
    setErros({})

    // Não existe transmissão nem armazenamento da mensagem
    addToast("Demonstração: a mensagem não foi enviada.", "info")

    // Mostro um aviso explícito de que nada foi enviado
    setSimulacaoConcluida(true)

    // Limpo o formulário
    setFormData({ nome: "", email: "", mensagem: "" })

  }

  return (
    <div className="contacto-page">
      <h1 className="contacto-titulo">Contacto</h1>

      {/* Resultado da simulação, sem alegar que a mensagem foi enviada */}
      {simulacaoConcluida && (
        <p className="contacto-sucesso" role="status" aria-live="polite">
          Demonstração: a mensagem não foi enviada nem será recebida pela equipa.
        </p>
      )}

      <p className="contacto-nota">
        Projeto académico: este formulário é apenas demonstrativo. Não envia nem guarda mensagens.
      </p>

      {/* Formulário de contacto */}
      <form onSubmit={handleSubmit} className="contacto-form" noValidate>

        <div className="contacto-form-group">
          <label htmlFor="contacto-nome">Nome *</label>
          <input
            ref={nomeRef}
            id="contacto-nome"
            type="text"
            name="nome"
            autoComplete="name"
            placeholder="Nome"
            className={`contacto-input ${erros.nome ? "error" : ""}`}
            value={formData.nome}
            onChange={handleChange}
            required
            aria-invalid={Boolean(erros.nome)}
            aria-describedby={erros.nome ? "erro-contacto-nome" : undefined}
          />
          {erros.nome && <p id="erro-contacto-nome" className="contacto-erro" role="alert">{erros.nome}</p>}
        </div>

        <div className="contacto-form-group">
          <label htmlFor="contacto-email">Email *</label>
          <input
            ref={emailRef}
            id="contacto-email"
            type="email"
            name="email"
            autoComplete="email"
            placeholder="Email"
            className={`contacto-input ${erros.email ? "error" : ""}`}
            value={formData.email}
            onChange={handleChange}
            required
            aria-invalid={Boolean(erros.email)}
            aria-describedby={erros.email ? "erro-contacto-email" : undefined}
          />
          {erros.email && <p id="erro-contacto-email" className="contacto-erro" role="alert">{erros.email}</p>}
        </div>

        <div className="contacto-form-group">
          <label htmlFor="contacto-mensagem">Mensagem *</label>
          <textarea
            ref={mensagemRef}
            id="contacto-mensagem"
            name="mensagem"
            placeholder="Mensagem"
            rows={8}
            className={`contacto-input ${erros.mensagem ? "error" : ""}`}
            value={formData.mensagem}
            onChange={handleChange}
            required
            aria-invalid={Boolean(erros.mensagem)}
            aria-describedby={erros.mensagem ? "erro-contacto-mensagem" : undefined}
          />
          {erros.mensagem && <p id="erro-contacto-mensagem" className="contacto-erro" role="alert">{erros.mensagem}</p>}
        </div>

        <div className="contacto-form-submit">
          <button type="submit" className="contacto-btn">
            Simular envio
          </button>
        </div>

      </form>
    </div>
  )
}

export default Contacto;