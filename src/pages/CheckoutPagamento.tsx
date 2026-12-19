import { useState, useContext, useRef } from "react"
import { Navigate, useLocation, useNavigate } from "react-router-dom"
import { CarrinhoContext } from "../context/CarrinhoContext"
import { FaPaypal, FaApplePay, FaGooglePay, FaUser, FaCreditCard } from "react-icons/fa6"
import { FaMobileScreenButton, FaHouse, FaCircleCheck } from "react-icons/fa6"
import { MdAtm } from "react-icons/md"
import OptimizedImage from "../components/OptimizedImage"
import "../styles/Checkout.css"
import { formatPreco } from "../utils/preco"
import { validarNumeroCartaoTeste, validarValidadeCartao, validarTelemovelPortugues, normalizarTelemovelPortugues } from "../context/checkoutValidation"
import { getOrderHistoryStorageKey, gerarIdEncomenda, isCheckoutDelivery, validarHistoricoEncomendas, MAX_HISTORICO_ENCOMENDAS, type EncomendaHistorico } from "../context/checkoutAccess"
import { AuthContext } from "../context/AuthContextValue"
import { ToastContext } from "../context/ToastContext"
import { lerStorage, escreverStorage } from "../context/storage"

function CheckoutPagamento() {
  const navigate = useNavigate()
  const location = useLocation()
  const entrega = (location.state as { entrega?: { nome: string; email: string; morada: string; cidade: string; codigoPostal: string; telefone: string } } | null)?.entrega

  // Puxo o carrinho para saber os itens e limpar no final
  const carrinho = useContext(CarrinhoContext)
  const auth = useContext(AuthContext)
  const { addToast } = useContext(ToastContext)
  const submissaoRef = useRef(false)
  const [aSubmeter, setASubmeter] = useState(false)

  // Estado do método de pagamento escolhido
  type MetodoPagamento = "cartao" | "mbway" | "multibanco" | "paypal" | "apple" | "google"
  const [metodo, setMetodo] = useState<MetodoPagamento | null>(null)

  // Estados do cartão
  const [cardNumber, setCardNumber] = useState("")
  const [expiry, setExpiry] = useState("")
  const [cvv, setCvv] = useState("")

  // Estado MBWay
  // Pré-preenchido com o telemóvel já recolhido na etapa de entrega.
  const [telemovel, setTelemovel] = useState(() => entrega?.telefone ?? "")

  // Bandeira do cartão detetada automaticamente

  // Erros de validação
  const [errors, setErrors] = useState<Record<string, string>>({})

  const { itens, limparCarrinho } = carrinho

  // Depois de concluir, o carrinho é limpo antes da navegação para a página
  // de sucesso; sem esta guarda, o redirect de carrinho vazio abaixo ganhava
  // a corrida e o utilizador caía em /carrinho sem ver a confirmação.
  const [concluido, setConcluido] = useState(false)

  // O pagamento só pode ser aberto depois de validar os dados de entrega,
  // com sessão ativa e com o email da entrega vinculado a essa sessão.
  if (itens.length === 0 && !concluido) return <Navigate to="/carrinho" replace />
  if (!auth?.user) return <Navigate to="/checkout/login" replace />
  if (!isCheckoutDelivery(entrega)) return <Navigate to="/checkout/entrega" replace />
  if (entrega.email.trim().toLowerCase() !== auth.user.email.trim().toLowerCase()) {
    return <Navigate to="/checkout/entrega" replace />
  }
  const emailSessao = auth.user.email

  // Total da compra
  const total = itens.reduce((acc, item) => acc + item.preco * item.quantidade, 0)

  // Deteta a bandeira do cartão pelos primeiros dígitos
  const detectBrand = (number: string): "visa" | "mastercard" | "amex" | null => {
    const cleaned = number.replace(/\s/g, "")
    if (/^4/.test(cleaned)) return "visa"
    if (/^5[1-5]/.test(cleaned) || /^2(22[1-9]|2[3-9]\d|[3-6]\d{2}|7[01]\d|720)/.test(cleaned)) return "mastercard"
    if (/^3[47]/.test(cleaned)) return "amex"
    return null
  }

  // A bandeira é derivada diretamente do número introduzido.
  const cardBrand = detectBrand(cardNumber)

  // Máscara do número do cartão
  const formatCardNumber = (value: string) => {
    const digits = value.replace(/\D/g, "")
    const match = digits.match(/(\d{0,4})(\d{0,4})(\d{0,4})(\d{0,4})/)
    if (!match) return digits
    return [match[1], match[2], match[3], match[4]].filter(Boolean).join(" ")
  }

  // Máscara da validade
  const formatExpiry = (value: string) => {
    const digits = value.replace(/\D/g, "")
    if (digits.length >= 2) {
      return `${digits.slice(0, 2)}/${digits.slice(2, 4)}`
    }
    return digits
  }

  // Máscara MBWay
  const formatTelemovel = (value: string) => normalizarTelemovelPortugues(value).slice(0, 9)

  // Validação do cartão
  const validateCard = (): Record<string, string> => {
    const newErrors: Record<string, string> = {}

    const cleanedNumber = cardNumber.replace(/\s/g, "")
    if (cleanedNumber.length < 15) {
      newErrors.card = "Número de cartão incompleto"
    } else if (!validarNumeroCartaoTeste(cleanedNumber)) {
      newErrors.card = "Usa um número de cartão de teste (ex.: 4111 1111 1111 1111). Cartões reais não são aceites nesta demonstração."
    }

    if (!validarValidadeCartao(expiry)) {
      newErrors.expiry = "Data inválida ou cartão expirado"
    }

    const requiredCvv = cardBrand === "amex" ? 4 : 3
    if (cvv.length !== requiredCvv) {
      newErrors.cvv = `CVV deve ter ${requiredCvv} dígitos`
    }

    return newErrors
  }

  // Validação MBWay
  const validateMBWay = (): Record<string, string> => {
    if (!validarTelemovelPortugues(telemovel)) {
      return { telemovel: "Telemóvel inválido (deve começar por 9 e ter 9 dígitos)" }
    }
    return {}
  }

  // Regista a encomenda simulada sem assumir que o armazenamento está disponível.
  const registarEncomenda = (): string | null => {
    if (itens.length === 0) return null

    const chaveHistorico = getOrderHistoryStorageKey(emailSessao)
    const leitura = lerStorage(chaveHistorico)
    if (!leitura.ok) {
      addToast("Não foi possível guardar o histórico. A simulação não foi concluída e o carrinho foi mantido.", "error")
      return null
    }

    let historicoAtual: EncomendaHistorico[] = []
    if (leitura.value) {
      try {
        historicoAtual = validarHistoricoEncomendas(JSON.parse(leitura.value) as unknown)
      } catch {
        addToast("O histórico anterior estava inválido e foi recuperado antes de guardar esta simulação.", "info")
      }
    }

    const novaEncomenda = {
      id: gerarIdEncomenda(),
      data: new Date().toLocaleDateString("pt-PT"),
      total: Math.round(total * 100) / 100,
      itens: itens.reduce((acc, item) => acc + item.quantidade, 0),
      status: "simulada" as const,
    }

    const guardado = escreverStorage(
      chaveHistorico,
      JSON.stringify([novaEncomenda, ...historicoAtual].slice(0, MAX_HISTORICO_ENCOMENDAS)),
    )
    if (!guardado) {
      addToast("Não foi possível guardar o histórico. A simulação não foi concluída e o carrinho foi mantido.", "error")
      return null
    }
    return novaEncomenda.id
  }

  const concluirCompra = () => {
    if (submissaoRef.current) return
    submissaoRef.current = true
    setASubmeter(true)

    const encomendaId = registarEncomenda()
    if (!encomendaId) {
      submissaoRef.current = false
      setASubmeter(false)
      return
    }

    try {
      window.sessionStorage.removeItem("hoop_checkout_entrega_rascunho")
    } catch {
      // O rascunho desaparece ao fechar o separador.
    }
    setConcluido(true)
    limparCarrinho()
    navigate("/checkout/sucesso", { state: { totalPago: Math.round(total * 100) / 100, entrega, encomendaId } })
  }

  // Finalizar pagamento
  const handleFinalizar = (e: React.FormEvent) => {
    e.preventDefault()
    setErrors({})

    if (!metodo) {
      setErrors({ payment: "Escolhe um método de pagamento." })
      document.querySelector<HTMLButtonElement>(".checkout-pagamento-metodos button")?.focus()
      return
    }

    let hasError = false

    if (metodo === "cartao") {
      const cardErrors = validateCard()
      if (Object.keys(cardErrors).length > 0) {
        setErrors(cardErrors)
        hasError = true
        const primeiroCampo = cardErrors.card ? "numero-cartao" : cardErrors.expiry ? "validade-cartao" : "cvv-cartao"
        document.getElementById(primeiroCampo)?.focus()
      }
    }

    if (metodo === "mbway") {
      const mbwayErrors = validateMBWay()
      if (Object.keys(mbwayErrors).length > 0) {
        setErrors(mbwayErrors)
        hasError = true
        document.getElementById("telemovel-mbway")?.focus()
      }
    }

    if (hasError) return

    // Os restantes métodos simulados avançam diretamente.
    concluirCompra()
  }

  return (
    <div className="checkout-page">

      {/* Barra de progresso */}
      <ol className="checkout-progress" aria-label="Etapa 3 de 4: pagamento">
        <li className="checkout-step ativo"><span className="checkout-step-num" aria-hidden="true">1</span><FaUser aria-hidden="true" /><span className="checkout-step-rotulo">Sessão</span></li>
        <li className="checkout-step ativo"><span className="checkout-step-num" aria-hidden="true">2</span><FaHouse aria-hidden="true" /><span className="checkout-step-rotulo">Entrega</span></li>
        <li className="checkout-step ativo" aria-current="step"><span className="checkout-step-num" aria-hidden="true">3</span><FaCreditCard aria-hidden="true" /><span className="checkout-step-rotulo">Pagamento</span></li>
        <li className="checkout-step"><span className="checkout-step-num" aria-hidden="true">4</span><FaCircleCheck aria-hidden="true" /><span className="checkout-step-rotulo">Conclusão</span></li>
      </ol>

      <div className="checkout-entrega-container">

        {/* Coluna esquerda */}
        <div className="checkout-form-left">
          <p className="checkout-eyebrow">Etapa 3 de 4 - Pagamento</p>
          <h1>Método de Pagamento - demonstração</h1>
          <p className="checkout-nota-demo">Projeto académico: nenhum pagamento é processado. Não introduzas dados reais - no cartão usa apenas números de teste públicos, como 4111 1111 1111 1111.</p>

          {/* Botões dos métodos */}
          <form onSubmit={handleFinalizar} noValidate>
          <div className="checkout-pagamento-metodos" role="group" aria-label="Método de pagamento">
            <button type="button" onClick={() => setMetodo("cartao")} className={metodo === "cartao" ? "ativo" : ""} aria-pressed={metodo === "cartao"}>
              <span className="metodo-radio" aria-hidden="true"></span><FaCreditCard size={22} aria-hidden="true" /><span className="metodo-nome">Cartão</span>
            </button>

            <button type="button" onClick={() => setMetodo("mbway")} className={metodo === "mbway" ? "ativo" : ""} aria-pressed={metodo === "mbway"}>
              <span className="metodo-radio" aria-hidden="true"></span><FaMobileScreenButton size={22} aria-hidden="true" /><span className="metodo-nome">MB Way</span>
            </button>

            <button type="button" onClick={() => setMetodo("multibanco")} className={metodo === "multibanco" ? "ativo" : ""} aria-pressed={metodo === "multibanco"}>
              <span className="metodo-radio" aria-hidden="true"></span><MdAtm size={22} aria-hidden="true" /><span className="metodo-nome">Multibanco</span>
            </button>

            <button type="button" onClick={() => setMetodo("paypal")} className={metodo === "paypal" ? "ativo" : ""} aria-pressed={metodo === "paypal"}>
              <span className="metodo-radio" aria-hidden="true"></span><FaPaypal size={22} aria-hidden="true" /><span className="metodo-nome">PayPal</span>
            </button>

            <button type="button" onClick={() => setMetodo("apple")} className={metodo === "apple" ? "ativo" : ""} aria-pressed={metodo === "apple"}>
              <span className="metodo-radio" aria-hidden="true"></span><FaApplePay size={26} aria-hidden="true" /><span className="metodo-nome">Apple Pay</span>
            </button>

            <button type="button" onClick={() => setMetodo("google")} className={metodo === "google" ? "ativo" : ""} aria-pressed={metodo === "google"}>
              <span className="metodo-radio" aria-hidden="true"></span><FaGooglePay size={26} aria-hidden="true" /><span className="metodo-nome">Google Pay</span>
            </button>
          </div>

          {errors.payment && <p className="error-message" role="alert">{errors.payment}</p>}

          {/* Formulário cartão */}
          {metodo === "cartao" && (
            <div className="checkout-form-group card-form">

              <div className="cartao-previsualizacao" aria-hidden="true">
                <div className="cartao-previsualizacao-topo">
                  <span className="cartao-previsualizacao-marca">HOOP</span>
                  <span className="cartao-teste-chip">Cartão de teste</span>
                </div>
                <p className="cartao-previsualizacao-numero">{formatCardNumber(cardNumber) || "•••• •••• •••• ••••"}</p>
                <div className="cartao-previsualizacao-rodape">
                  <span>{cardBrand ? cardBrand.toUpperCase() : "DEMONSTRAÇÃO"}</span>
                  <span>{formatExpiry(expiry) || "MM/AA"}</span>
                </div>
              </div>

              <div className="card-input-wrapper">
                <label htmlFor="numero-cartao">Número do cartão (demonstração)</label>
                <input
                  id="numero-cartao"
                  type="text"
                  placeholder="4111 1111 1111 1111"
                  value={formatCardNumber(cardNumber)}
                  onChange={(e) => setCardNumber(e.target.value)}
                  maxLength={23}
                  autoComplete="off"
                  inputMode="numeric"
                  className={errors.card ? "error" : ""}
                  aria-invalid={Boolean(errors.card)}
                  aria-describedby={errors.card ? "erro-cartao" : undefined}
                />

                {cardBrand && (
                  <div className={`card-brand ${cardBrand}`}>
                    <span className="brand-text">{cardBrand.toUpperCase()}</span>
                  </div>
                )}

                {errors.card && <span id="erro-cartao" className="error-message" role="alert">{errors.card}</span>}
              </div>

              <div className="card-row">

                <div className="card-input-wrapper">
                  <label htmlFor="validade-cartao">Validade (MM/AA)</label>
                  <input
                    id="validade-cartao"
                    type="text"
                    placeholder="MM/AA"
                    value={formatExpiry(expiry)}
                    onChange={(e) => setExpiry(e.target.value)}
                    maxLength={5}
                    autoComplete="off"
                    inputMode="numeric"
                    className={errors.expiry ? "error" : ""}
                    aria-invalid={Boolean(errors.expiry)}
                    aria-describedby={errors.expiry ? "erro-validade" : undefined}
                  />
                  {errors.expiry && <span id="erro-validade" className="error-message" role="alert">{errors.expiry}</span>}
                </div>

                <div className="card-input-wrapper">
                  <label htmlFor="cvv-cartao">Código de segurança (CVV)</label>
                  <input
                    id="cvv-cartao"
                    type="text"
                    placeholder="CVV"
                    value={cvv}
                    onChange={(e) => setCvv(e.target.value.replace(/\D/g, ""))}
                    maxLength={4}
                    autoComplete="off"
                    inputMode="numeric"
                    className={errors.cvv ? "error" : ""}
                    aria-invalid={Boolean(errors.cvv)}
                    aria-describedby={errors.cvv ? "erro-cvv" : undefined}
                  />
                  {errors.cvv && <span id="erro-cvv" className="error-message" role="alert">{errors.cvv}</span>}
                </div>

              </div>
            </div>
          )}

          {/* MBWay */}
          {metodo === "mbway" && (
            <div className="checkout-form-group mbway-painel">
              <p className="mbway-nota">Simulação MB WAY: nenhum pedido de pagamento é enviado para o telemóvel.</p>
              <label htmlFor="telemovel-mbway">Telemóvel para MB Way (demonstração)</label>
              <input
                id="telemovel-mbway"
                type="tel"
                placeholder="Telemóvel (9xxxxxxxx)"
                value={formatTelemovel(telemovel)}
                onChange={(e) => setTelemovel(e.target.value)}
                maxLength={16}
                autoComplete="tel"
                inputMode="tel"
                className={errors.telemovel ? "error" : ""}
                aria-invalid={Boolean(errors.telemovel)}
                aria-describedby={errors.telemovel ? "erro-telemovel" : undefined}
              />
              {errors.telemovel && <span id="erro-telemovel" className="error-message" role="alert">{errors.telemovel}</span>}
            </div>
          )}

          {metodo === "multibanco" && (
            <p className="multibanco-nota">O Multibanco é apenas uma opção ilustrativa. Esta demonstração não emite referências nem recebe pagamentos.</p>
          )}

          {/* Métodos externos */}
          {["paypal", "apple", "google"].includes(metodo || "") && (
            <p className="redirect-info">
              <strong>{metodo?.toUpperCase()}</strong> é apresentado apenas para fins demonstrativos. Não existe redirecionamento nem cobrança.
            </p>
          )}

          {/* A navegação de regresso preserva os dados de entrega desta simulação. */}
          <div className="checkout-actions">
            <button type="button" className="checkout-btn secondary" onClick={() => navigate("/checkout/entrega", { state: { entrega } })}>
              Voltar aos Dados de Entrega
            </button>
            <button type="submit" className="checkout-btn large" disabled={aSubmeter}>
              {aSubmeter ? "A concluir…" : "Concluir simulação"}
            </button>
          </div>

          <p className="checkout-nota-confianca">Simulação académica: nenhum pagamento é processado, nenhum dado de pagamento sai deste navegador e cartões reais não são aceites.</p>

          </form>

          {/* Botão final */}
        </div>

        {/* Coluna direita - resumo */}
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
            <span>Total da simulação</span>
            <strong>{formatPreco(total)}</strong>
          </div>
          <p className="resumo-nota">Simulação académica: não existe envio real nem cobrança de portes.</p>
        </div>
      </div>
    </div>
  )
}

export default CheckoutPagamento;