import { useContext } from "react"
import { Link, useNavigate } from "react-router-dom"
import { CarrinhoContext } from "../context/CarrinhoContext"
import { ToastContext } from "../context/ToastContext"
import { AuthContext } from "../context/AuthContextValue"
import OptimizedImage from "../components/OptimizedImage"
import { formatPreco } from "../utils/preco"
import "../styles/Carrinho.css"

function Carrinho() {
  const navigate = useNavigate()
  const { itens, removerProduto, alterarQuantidade, carrinhoQtd } = useContext(CarrinhoContext)
  const { addToast } = useContext(ToastContext)
  const auth = useContext(AuthContext)
  const total = itens.reduce((acc, item) => acc + item.preco * item.quantidade, 0)

  const handleRemover = (id: number, tamanho?: string) => {
    removerProduto(id, tamanho)
    addToast("Produto removido do carrinho", "info")
  }

  const handleAlterarQuantidade = (id: number, novaQuantidade: number, tamanho?: string) => {
    if (novaQuantidade < 1) return
    if (novaQuantidade > 99) {
      addToast("A quantidade máxima por produto é 99.", "error")
      return
    }
    alterarQuantidade(id, novaQuantidade, tamanho)
    const item = itens.find(i => i.id === id && i.tamanho === tamanho)
    addToast(`Quantidade de ${item?.nome ?? "produto"} atualizada para ${novaQuantidade}.`, "success")
  }

  // Com sessão ativa, o checkout salta o passo de login e mantém a identidade.
  const handleFinalizarCompra = () => {
    navigate(auth?.isAuthenticated ? "/checkout/entrega" : "/checkout/login")
  }

  if (itens.length === 0) {
    return (
      <div className="carrinho-page carrinho-page-vazio">
        <div className="carrinho-vazio">
          <svg className="carrinho-vazio-campo" viewBox="0 0 200 120" aria-hidden="true" focusable="false">
            <rect x="4" y="4" width="192" height="112" rx="10" fill="none" stroke="currentColor" strokeWidth="2" />
            <line x1="100" y1="4" x2="100" y2="116" stroke="currentColor" strokeWidth="2" />
            <circle cx="100" cy="60" r="22" fill="none" stroke="currentColor" strokeWidth="2" />
            <rect x="4" y="38" width="34" height="44" fill="none" stroke="currentColor" strokeWidth="2" />
            <rect x="162" y="38" width="34" height="44" fill="none" stroke="currentColor" strokeWidth="2" />
          </svg>
          <p className="carrinho-eyebrow">HOOP - Carrinho</p>
          <h1>O teu carrinho está vazio</h1>
          <p>Explora a coleção e adiciona os teus produtos favoritos</p>
          <Link to="/produtos" className="carrinho-vazio-btn">
            Ver Produtos
            <span className="carrinho-cta-seta" aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="carrinho-page">
      <header className="carrinho-cabecalho">
        <p className="carrinho-eyebrow">HOOP - O teu jogo</p>
        <h1 className="carrinho-titulo">Carrinho <span className="carrinho-titulo-qtd">({carrinhoQtd} itens)</span></h1>
      </header>
      <div className="carrinho-itens">
        {itens.map(item => (
          <div key={`${item.id}-${item.tamanho ?? "sem-tamanho"}`} className="carrinho-item">
            <Link to={`/produto/${item.id}`} className="carrinho-item-img-link">
              <OptimizedImage src={item.imagens[0] ?? ""} alt={item.nome} width={120} height={120} loading="lazy" decoding="async" className="carrinho-item-img" sizes="120px" />
            </Link>
            <div className="carrinho-item-info">
              <div className="carrinho-item-topo">
                <div className="carrinho-item-identidade">
                  <Link to={`/produto/${item.id}`} className="carrinho-item-nome"><h2>{item.nome}</h2></Link>
                  {item.jogador && <p className="carrinho-item-jogador">{item.jogador}</p>}
                  {item.equipa && <p className="carrinho-item-equipa">{item.equipa}</p>}
                  {item.tamanho && <p className="carrinho-item-tamanho"><span className="carrinho-tamanho-chip">Tamanho: {item.tamanho}</span></p>}
                </div>
                <p className="carrinho-item-preco-unidade">{formatPreco(item.preco)}</p>
              </div>
              <div className="carrinho-item-rodape">
                <div className="carrinho-quantidade">
                  <button type="button" onClick={() => handleAlterarQuantidade(item.id, item.quantidade - 1, item.tamanho)} disabled={item.quantidade === 1} aria-label={`− Diminuir quantidade de ${item.nome}`}>−</button>
                  <span aria-live="polite" aria-label={`Quantidade: ${item.quantidade}`}>{item.quantidade}</span>
                  <button type="button" onClick={() => handleAlterarQuantidade(item.id, item.quantidade + 1, item.tamanho)} disabled={item.quantidade >= 99} aria-label={`+ Aumentar quantidade de ${item.nome}`}>+</button>
                </div>
                <p className="carrinho-item-subtotal">Subtotal: {formatPreco(item.preco * item.quantidade)}</p>
                <button type="button" className="carrinho-remover" aria-label={`Remover ${item.nome} do carrinho`} onClick={() => handleRemover(item.id, item.tamanho)}>Remover</button>
              </div>
            </div>
          </div>
        ))}
      </div>
      <aside className="carrinho-resumo" aria-label="Resumo do carrinho">
        <h2 className="carrinho-resumo-titulo">Resumo</h2>
        <div className="carrinho-resumo-linha">
          <span>Subtotal</span>
          <span className="carrinho-resumo-valor">{formatPreco(total)}</span>
        </div>
        <div className="carrinho-resumo-linha">
          <span>Portes</span>
          <span className="carrinho-resumo-valor">Sem portes nesta simulação</span>
        </div>
        <div className="carrinho-total"><h2>Total: {formatPreco(total)}</h2></div>
        <p className="carrinho-resumo-nota">Demonstração académica: não há portes, pagamentos nem envios reais. O total corresponde apenas aos produtos do carrinho.</p>
        <button type="button" className="carrinho-finalizar" onClick={handleFinalizarCompra}>
          Finalizar Compra
          <span className="carrinho-cta-seta" aria-hidden="true">→</span>
        </button>
        <Link to="/produtos" className="carrinho-continuar">← Continuar a comprar</Link>
      </aside>
    </div>
  )
}

export default Carrinho
