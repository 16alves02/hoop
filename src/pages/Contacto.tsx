import { useState, useContext } from "react"
import { ToastContext } from "../context/ToastContext"
import "../styles/Contacto.css"

function Contacto() {
  // Puxo o contexto dos toasts para mostrar feedback ao utilizador
  const { addToast } = useContext(ToastContext)

  // Estado simples para guardar os valores do formulário
  const [formData, setFormData] = useState({ nome: "", email: "", mensagem: "" })

  // Estado para mostrar o resultado da simulação, sem alegar envio real
  const [simulacaoConcluida, setSimulacaoConcluida] = useState(false)

  // Atualiza o estado sempre que o utilizador escreve num campo
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
    setSimulacaoConcluida(false)
  }

  // Quando o utilizador pede para simular a submissão
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    // Validar valores normalizados, não apenas strings que podem conter espaços.
    const nome = formData.nome.trim()
    const email = formData.email.trim()
    const mensagem = formData.mensagem.trim()

    if (!nome || !email || !mensagem) {
      addToast("Preenche todos os campos com valores válidos.", "error")
      return
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      addToast("Introduz um endereço de email válido.", "error")
      return
    }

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

      <p className="contacto-nota" role="note">
        Projeto académico: este formulário é apenas demonstrativo. Não envia nem guarda mensagens.
      </p>

      {/* Formulário de contacto */}
      <form onSubmit={handleSubmit} className="contacto-form">

        <div className="contacto-form-group">
          <label htmlFor="contacto-nome">Nome</label>
          <input
            id="contacto-nome"
            type="text"
            name="nome"
            aria-label="Nome"
            autoComplete="name"
            placeholder="Nome"
            className="contacto-input"
            value={formData.nome}
            onChange={handleChange}
            required
          />
        </div>

        <div className="contacto-form-group">
          <label htmlFor="contacto-email">Email</label>
          <input
            id="contacto-email"
            type="email"
            name="email"
            aria-label="Email"
            autoComplete="email"
            placeholder="Email"
            className="contacto-input"
            value={formData.email}
            onChange={handleChange}
            required
          />
        </div>

        <div className="contacto-form-group">
          <label htmlFor="contacto-mensagem">Mensagem</label>
          <textarea
            id="contacto-mensagem"
            name="mensagem"
            aria-label="Mensagem"
            placeholder="Mensagem"
            rows={8}
            className="contacto-input"
            value={formData.mensagem}
            onChange={handleChange}
            required
          />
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