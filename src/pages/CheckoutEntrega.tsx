import { useContext, useState } from "react"
import { Navigate, useLocation, useNavigate } from "react-router-dom"
import { AuthContext } from "../context/AuthContextValue"
import { CarrinhoContext } from "../context/CarrinhoContext"
import { isValidCheckoutCity } from "../context/checkoutAccess"
import { normalizarTelemovelPortugues, validarEmail } from "../context/checkoutValidation"
import { FaUser, FaCreditCard } from "react-icons/fa6"
import { FaHouse, FaCircleCheck } from "react-icons/fa6"
import OptimizedImage from "../components/OptimizedImage"
import "../styles/Checkout.css"
import { formatPreco } from "../utils/preco"

interface FormErrors {
  nome?: string
  email?: string
  morada?: string
  cidade?: string
  codigoPostal?: string
  telefone?: string
}

// Rascunho da entrega guardado apenas na sessão deste separador, para o
// Voltar do browser não apagar o formulário. É removido ao concluir.
const CHAVE_RASCUNHO_ENTREGA = "hoop_checkout_entrega_rascunho"

function lerRascunhoEntrega(): Partial<{ morada: string; cidade: string; codigoPostal: string; telefone: string }> {
  try {
    const bruto = window.sessionStorage.getItem(CHAVE_RASCUNHO_ENTREGA)
    if (!bruto) return {}
    const parsed = JSON.parse(bruto) as unknown
    if (typeof parsed !== "object" || parsed === null) return {}
    const dados = parsed as Record<string, unknown>
    const texto = (valor: unknown) => (typeof valor === "string" ? valor : "")
    return {
      morada: texto(dados.morada),
      cidade: texto(dados.cidade),
      codigoPostal: texto(dados.codigoPostal),
      telefone: texto(dados.telefone),
    }
  } catch {
    return {}
  }
}

function CheckoutEntrega() {
  const navigate = useNavigate()
  const location = useLocation()
  const entregaAnterior = (location.state as { entrega?: Partial<{ nome: string; email: string; morada: string; cidade: string; codigoPostal: string; telefone: string }> } | null)?.entrega

  // Puxo o user autenticado e o carrinho
  // Se algum deles não existir, nem vale a pena renderizar a página
  const auth = useContext(AuthContext)
  const carrinho = useContext(CarrinhoContext)

  // Estado do formulário, já pré-preenchido com nome e email do user autenticado.
  // Sem state de navegação, recupera o rascunho desta sessão do separador.
  const [form, setForm] = useState(() => {
    const rascunho = entregaAnterior ? {} : lerRascunhoEntrega()
    return {
      nome: auth?.user?.nome ?? "",
      email: auth?.user?.email ?? "",
      morada: entregaAnterior?.morada ?? rascunho.morada ?? "",
      cidade: entregaAnterior?.cidade ?? rascunho.cidade ?? "",
      codigoPostal: entregaAnterior?.codigoPostal ?? rascunho.codigoPostal ?? "",
      telefone: entregaAnterior?.telefone ?? rascunho.telefone ?? ""
    }
  })

  // Estados para erros e para saber se o utilizador já mexeu num campo
  const [errors, setErrors] = useState<FormErrors>({})
  const [touched, setTouched] = useState<Record<string, boolean>>({})

  // Sem sessão, regressa ao login; sem contexto de carrinho, regressa ao carrinho.
  if (!auth?.user) return <Navigate to="/checkout/login" replace />
  if (!carrinho) return <Navigate to="/carrinho" replace />

  const { itens } = carrinho
  if (itens.length === 0) return <Navigate to="/carrinho" replace />

  const total = itens.reduce((acc, item) => acc + item.preco * item.quantidade, 0)

  const guardarRascunho = (dados: typeof form) => {
    try {
      window.sessionStorage.setItem(CHAVE_RASCUNHO_ENTREGA, JSON.stringify({
        morada: dados.morada,
        cidade: dados.cidade,
        codigoPostal: dados.codigoPostal,
        telefone: dados.telefone,
      }))
    } catch {
      // Sem sessionStorage, o formulário continua a funcionar nesta página.
    }
  }

  // Atualiza o estado do formulário e marca o campo como touched
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setForm(prev => {
      const seguinte = { ...prev, [name]: value }
      guardarRascunho(seguinte)
      return seguinte
    })
    setTouched(prev => ({ ...prev, [name]: true }))

    // Se o campo tinha erro, limpo-o quando o utilizador começa a escrever
    if (errors[name as keyof FormErrors]) {
      setErrors(prev => ({ ...prev, [name as keyof FormErrors]: undefined }))
    }
  }

  // Validação básica dos campos
  const validateForm = (): FormErrors => {
    const newErrors: FormErrors = {}

    if (!form.nome.trim()) {
      newErrors.nome = "O nome da sessão demonstrativa está em falta. Termina a sessão e volta a iniciar."
    }

    if (!validarEmail(form.email)) {
      newErrors.email = "O email da sessão demonstrativa é inválido. Termina a sessão e volta a iniciar."
    }

    if (!form.morada.trim()) {
      newErrors.morada = "A morada é obrigatória"
    } else if (form.morada.trim().length < 5) {
      newErrors.morada = "A morada deve ter pelo menos 5 caracteres"
    }

    if (!form.cidade.trim()) {
      newErrors.cidade = "A cidade é obrigatória"
    } else if (!isValidCheckoutCity(form.cidade)) {
      newErrors.cidade = "Cidade inválida. Verifique os caracteres introduzidos"
    }

    const cpRegex = /^[1-9]\d{3}-\d{3}$/
    if (!form.codigoPostal.trim()) {
      newErrors.codigoPostal = "O código postal é obrigatório"
    } else if (!cpRegex.test(form.codigoPostal.trim())) {
      newErrors.codigoPostal = "Formato inválido. Use 0000-000"
    }

    if (!form.telefone.trim()) {
      newErrors.telefone = "O telefone é obrigatório"
    } else if (!/^9\d{8}$/.test(normalizarTelemovelPortugues(form.telefone))) {
      newErrors.telefone = "Telemóvel inválido. Deve começar por 9 e ter 9 dígitos"
    }

    return newErrors
  }

  // Quando o utilizador tenta avançar para pagamento
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    const validationErrors = validateForm()
    
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)

      const ordemCampos = ["nome", "email", "morada", "cidade", "codigoPostal", "telefone"] as const
      const primeiroInvalido = ordemCampos.find(campo => validationErrors[campo])
      if (primeiroInvalido) {
        const idCampo = primeiroInvalido === "nome" ? "nome-entrega" : primeiroInvalido === "email" ? "email-entrega" : primeiroInvalido
        document.getElementById(idCampo)?.focus()
      }

      // Marco todos os campos como touched para mostrar os erros todos
      setTouched({
        nome: true,
        email: true,
        morada: true,
        cidade: true,
        codigoPostal: true,
        telefone: true
      })
      return
    }

    // Transporta os dados apenas durante este checkout; o rascunho fica
    // apenas na sessão deste separador e é removido ao concluir.
    guardarRascunho(form)
    navigate("/checkout/pagamento", { state: { entrega: { ...form, telefone: normalizarTelemovelPortugues(form.telefone) } } })
  }

  // Formata automaticamente o código postal enquanto o utilizador escreve
  const formatCodigoPostal = (value: string) => {
    const digits = value.replace(/\D/g, "")
    if (digits.length >= 4) {
      return `${digits.slice(0, 4)}-${digits.slice(4, 7)}`
    }
    return digits
  }

  // Garante que o telefone só tem números e no máximo 9 dígitos
  const formatTelefone = (value: string) => normalizarTelemovelPortugues(value).slice(0, 9)

  return (
    <div className="checkout-page">

      {/* Barra de progresso do checkout */}
      <ol className="checkout-progress" aria-label="Etapa 2 de 4: dados de entrega">
        <li className="checkout-step ativo"><span className="checkout-step-num" aria-hidden="true">1</span><FaUser aria-hidden="true" /><span className="checkout-step-rotulo">Sessão</span></li>
        <li className="checkout-step ativo" aria-current="step"><span className="checkout-step-num" aria-hidden="true">2</span><FaHouse aria-hidden="true" /><span className="checkout-step-rotulo">Entrega</span></li>
        <li className="checkout-step"><span className="checkout-step-num" aria-hidden="true">3</span><FaCreditCard aria-hidden="true" /><span className="checkout-step-rotulo">Pagamento</span></li>
        <li className="checkout-step"><span className="checkout-step-num" aria-hidden="true">4</span><FaCircleCheck aria-hidden="true" /><span className="checkout-step-rotulo">Conclusão</span></li>
      </ol>

      <div className="checkout-entrega-container">

        {/* Coluna esquerda - formulário de entrega */}
        <div className="checkout-form-left">
          <p className="checkout-eyebrow">Etapa 2 de 4 - Entrega</p>
          <h1>Dados de Entrega</h1>
          <p className="checkout-nota-demo">Projeto académico: estes dados são usados apenas nesta simulação e não são enviados para um serviço de entrega. Um rascunho fica guardado apenas na sessão deste separador até concluíres ou fechares o separador.</p>

          <form className="checkout-form-content" onSubmit={handleSubmit} noValidate>

            <h2 className="checkout-form-seccao">A tua sessão</h2>

            {/* Identidade da sessão demonstrativa (só leitura) */}
            <div className="checkout-form-group">
              <label htmlFor="nome-entrega">Nome *</label>
              <input
                id="nome-entrega"
                name="nome"
                type="text"
                autoComplete="name"
                value={form.nome}
                readOnly
                aria-invalid={Boolean(touched.nome && errors.nome)}
                aria-describedby={touched.nome && errors.nome ? "erro-nome" : undefined}
                className={touched.nome && errors.nome ? "error" : ""}
              />
              {touched.nome && errors.nome && (
                <span id="erro-nome" className="error-message" role="alert">{errors.nome}</span>
              )}
            </div>

            <div className="checkout-form-group">
              <label htmlFor="email-entrega">Email *</label>
              <input
                id="email-entrega"
                name="email"
                type="email"
                autoComplete="email"
                value={form.email}
                readOnly
                aria-invalid={Boolean(touched.email && errors.email)}
                aria-describedby={touched.email && errors.email ? "erro-email" : undefined}
                className={touched.email && errors.email ? "error" : ""}
              />
              {touched.email && errors.email && (
                <span id="erro-email" className="error-message" role="alert">{errors.email}</span>
              )}
            </div>

            <h2 className="checkout-form-seccao">Morada de entrega</h2>

            {/* Morada */}
            <div className="checkout-form-group">
              <label htmlFor="morada">Morada completa *</label>
              <input
                id="morada"
                name="morada"
                type="text"
                autoComplete="street-address"
                aria-invalid={Boolean(touched.morada && errors.morada)}
                aria-describedby={touched.morada && errors.morada ? "erro-morada" : undefined}
                placeholder="Morada completa (rua, nº, andar...)"
                value={form.morada}
                onChange={handleChange}
                required
                className={touched.morada && errors.morada ? "error" : ""}
              />
              {touched.morada && errors.morada && (
                <span id="erro-morada" className="error-message" role="alert">{errors.morada}</span>
              )}
            </div>

            <div className="checkout-form-linha">
            {/* Cidade */}
            <div className="checkout-form-group">
              <label htmlFor="cidade">Cidade *</label>
              <input
                id="cidade"
                name="cidade"
                type="text"
                autoComplete="address-level2"
                aria-invalid={Boolean(touched.cidade && errors.cidade)}
                aria-describedby={touched.cidade && errors.cidade ? "erro-cidade" : undefined}
                placeholder="Cidade"
                value={form.cidade}
                onChange={handleChange}
                required
                className={touched.cidade && errors.cidade ? "error" : ""}
              />
              {touched.cidade && errors.cidade && (
                <span id="erro-cidade" className="error-message" role="alert">{errors.cidade}</span>
              )}
            </div>

            {/* Código Postal */}
            <div className="checkout-form-group">
              <label htmlFor="codigoPostal">Código postal *</label>
              <input
                id="codigoPostal"
                name="codigoPostal"
                type="text"
                autoComplete="postal-code"
                aria-invalid={Boolean(touched.codigoPostal && errors.codigoPostal)}
                aria-describedby={touched.codigoPostal && errors.codigoPostal ? "erro-codigo-postal" : undefined}
                placeholder="Código Postal (ex: 1000-001)"
                value={formatCodigoPostal(form.codigoPostal)}
                onChange={(e) => {
                  const formatted = formatCodigoPostal(e.target.value)
                  setForm(prev => {
                    const seguinte = { ...prev, codigoPostal: formatted }
                    guardarRascunho(seguinte)
                    return seguinte
                  })
                  setTouched(prev => ({ ...prev, codigoPostal: true }))
                  setErrors(prev => ({ ...prev, codigoPostal: undefined }))
                }}
                required
                maxLength={8}
                className={touched.codigoPostal && errors.codigoPostal ? "error" : ""}
              />
              {touched.codigoPostal && errors.codigoPostal && (
                <span id="erro-codigo-postal" className="error-message" role="alert">{errors.codigoPostal}</span>
              )}
            </div>
            </div>

            {/* Telefone */}
            <div className="checkout-form-group">
              <label htmlFor="telefone">Telemóvel *</label>
              <input
                id="telefone"
                name="telefone"
                type="tel"
                autoComplete="tel"
                aria-invalid={Boolean(touched.telefone && errors.telefone)}
                aria-describedby={touched.telefone && errors.telefone ? "erro-telefone" : undefined}
                placeholder="Telemóvel (9xxxxxxxx)"
                value={formatTelefone(form.telefone)}
                onChange={(e) => {
                  const formatted = formatTelefone(e.target.value)
                  setForm(prev => {
                    const seguinte = { ...prev, telefone: formatted }
                    guardarRascunho(seguinte)
                    return seguinte
                  })
                  setTouched(prev => ({ ...prev, telefone: true }))
                  setErrors(prev => ({ ...prev, telefone: undefined }))
                }}
                required
                maxLength={16}
                className={touched.telefone && errors.telefone ? "error" : ""}
              />
              {touched.telefone && errors.telefone && (
                <span id="erro-telefone" className="error-message" role="alert">{errors.telefone}</span>
              )}
            </div>

            {/* Botões */}
            <div className="checkout-actions">
              <button
                type="button"
                className="checkout-btn secondary"
                onClick={() => navigate("/carrinho")}
              >
                Voltar ao Carrinho
              </button>

              <button type="submit" className="checkout-btn">
                Continuar para Pagamento
                <span className="checkout-cta-seta" aria-hidden="true">→</span>
              </button>
            </div>
          </form>
        </div>

        {/* Coluna direita - resumo da encomenda */}
        <div className="checkout-resumo">
          <p className="checkout-eyebrow">HOOP - Resumo</p>
          <h2>Resumo da Encomenda ({itens.reduce((acc, item) => acc + item.quantidade, 0)} itens)</h2>

          <div className="resumo-itens">
            {itens.map(item => (
              <div key={`${item.id}-${item.tamanho ?? "sem-tamanho"}`} className="resumo-item">
                <div className="resumo-item-info">
                  <OptimizedImage src={item.imagens[0] ?? ""} alt={item.nome} width={80} height={80} loading="lazy" decoding="async" className="resumo-img" sizes="80px" />
                  <div>
                    <p className="resumo-nome">{item.nome}</p>
                    {item.tamanho && <p className="resumo-tamanho"><span className="resumo-tamanho-chip">Tamanho: {item.tamanho}</span></p>}
                    <p className="resumo-quantidade">Quantidade: {item.quantidade}</p>
                  </div>
                </div>
                <p className="resumo-preco">
                  {formatPreco((item.preco * item.quantidade))}
                </p>
              </div>
            ))}
          </div>

          <div className="resumo-linha">
            <span>Subtotal</span>
            <span className="resumo-linha-valor">{formatPreco(total)}</span>
          </div>
          <div className="resumo-linha">
            <span>Portes</span>
            <span className="resumo-linha-valor">Sem portes nesta simulação</span>
          </div>

          <div className="resumo-total">
            <span>Total</span>
            <strong>{formatPreco(total)}</strong>
          </div>
          <p className="resumo-nota">Simulação académica: não existe envio real nem cobrança de portes.</p>
        </div>
      </div>
    </div>
  )
}

export default CheckoutEntrega;