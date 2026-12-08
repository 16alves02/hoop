import { Link } from "react-router-dom"
import type { Produto } from "../data/produtos"
import { useContext } from "react"
import { CarrinhoContext } from "../context/CarrinhoContext"
import { FavoritosContext } from "../context/FavoritosContext"
import { ToastContext } from "../context/ToastContext"
import ImageLoader from "./ImageLoader"
import { FaHeart, FaRegHeart } from "react-icons/fa6"
import { corParaCss } from "../context/productFilters"
import { formatPreco, descontoPercentagem } from "../utils/preco"

type ProdutoCardProps = {
  produto: Produto
  prioridade?: boolean
}

function ProdutoCard({ produto, prioridade = false }: ProdutoCardProps) {
  // Contexto do carrinho, onde tenho a função para adicionar produtos
  const { adicionarProduto } = useContext(CarrinhoContext)

  // Contexto dos favoritos, onde controlo se um produto está ou não guardado
  const { adicionarFavorito, removerFavorito, estaNosFavoritos } = useContext(FavoritosContext)

  // Contexto dos toasts, para mostrar notificações rápidas
  const { addToast } = useContext(ToastContext)

  // Verifico se o produto tem tamanhos, porque isso muda o comportamento do botão Comprar
  const hasTamanhos = produto.tamanhos && produto.tamanhos.length > 0

  // Verifico se o produto já está nos favoritos
  const isFavorito = estaNosFavoritos(produto.id)

  const desconto = descontoPercentagem(produto.preco, produto.precoOriginal)
  const poupanca = desconto && produto.precoOriginal ? produto.precoOriginal - produto.preco : null
  const segundaImagem = produto.imagens[1]
  const avaliacoes = produto.reviews ?? []
  const mediaAvaliacoes = avaliacoes.length
    ? avaliacoes.reduce((acc, r) => acc + Math.min(5, Math.max(1, r.estrelas)), 0) / avaliacoes.length
    : null
  const meta = [produto.marca, produto.jogador, produto.equipa].filter(Boolean).join(" · ")

  // Função para alternar entre adicionar e remover dos favoritos
  // Uso preventDefault e stopPropagation para não abrir a página do produto quando clico no coração
  const toggleFavorito = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()

    if (isFavorito) {
      removerFavorito(produto.id)
      addToast("Removido dos favoritos", "info")
    } else {
      adicionarFavorito(produto)
      addToast("Adicionado aos favoritos", "success")
    }
  }

  // Adição rápida (produtos sem tamanhos); com tamanhos, a escolha faz-se no detalhe
  const handleAdicionarCarrinho = () => {
    if (adicionarProduto(produto)) {
      addToast("Produto adicionado ao carrinho!", "success")
    } else {
      addToast("Limite de 99 unidades deste produto atingido.", "error")
    }
  }

  return (
    <article className="produto-card">
      {/* Selos de promoção e novidade */}
      <div className="produto-card-selos">
        {produto.promocao && (
          <span className="produto-sale-badge">
            {desconto ? `-${desconto}%` : "Promoção"}
          </span>
        )}
        {produto.novidade && <span className="produto-new-badge">Novo</span>}
      </div>

      {/* Imagem: link visual para o detalhe (a paragem de teclado é o nome) */}
      <Link to={`/produto/${produto.id}`} className="produto-card-link" tabIndex={-1} aria-hidden="true">
        <ImageLoader
          src={produto.imagens[0] ?? ""}
          alt=""
          className="produto-card-imagem"
          loading={prioridade ? "eager" : "lazy"}
          fetchPriority={prioridade ? "high" : "auto"}
        />
        {/* Segunda vista em hover/foco, apenas quando o produto tem outra imagem */}
        {segundaImagem && (
          <ImageLoader
            src={segundaImagem}
            alt=""
            className="produto-card-imagem produto-card-imagem-alt"
            loading="lazy"
          />
        )}
      </Link>

      {/* Botão do favorito, fica por cima da imagem */}
      <button type="button" onClick={toggleFavorito} className="produto-card-favorito" aria-label={isFavorito ? `Remover ${produto.nome} dos favoritos` : `Adicionar ${produto.nome} aos favoritos`} aria-pressed={isFavorito}>
        {isFavorito ? <FaHeart aria-hidden="true" /> : <FaRegHeart aria-hidden="true" />}
      </button>

      <div className="produto-card-info">
        {/* Nome sempre visível e ligado ao detalhe */}
        <h3 className="produto-card-nome">
          <Link to={`/produto/${produto.id}`}>{produto.nome}</Link>
        </h3>
        {meta && <p className="produto-card-meta">{meta}</p>}

        {/* Avaliação média (apenas quando existem avaliações) */}
        {mediaAvaliacoes !== null && (
          <p className="produto-card-avaliacao" aria-label={`Avaliação média ${mediaAvaliacoes.toFixed(1)} de 5, em ${avaliacoes.length} ${avaliacoes.length === 1 ? "avaliação" : "avaliações"}`}>
            <span aria-hidden="true">★ {mediaAvaliacoes.toFixed(1)}</span>
            <span className="produto-card-avaliacao-conta" aria-hidden="true">({avaliacoes.length})</span>
          </p>
        )}

        {/* Cores disponíveis */}
        {produto.cores && produto.cores.length > 0 && (
          <p className="produto-card-cores" aria-label={`Cores: ${produto.cores.join(", ")}`}>
            {produto.cores.slice(0, 5).map(cor => (
              <span
                key={cor}
                className="produto-card-cor"
                style={{ backgroundColor: corParaCss(cor) }}
                aria-hidden="true"
              />
            ))}
          </p>
        )}

        {/* Preço (com preço original riscado em promoção) */}
        <div className="produto-card-preco-bloco">
          <p className={`produto-card-preco${desconto ? " produto-card-preco-promo" : ""}`}>
            {formatPreco(produto.preco)}
            {desconto && produto.precoOriginal && (
              <s className="produto-card-preco-original">{formatPreco(produto.precoOriginal)}</s>
            )}
          </p>
          {poupanca !== null && poupanca > 0 && (
            <p className="produto-card-poupanca">Poupas {formatPreco(poupanca)}</p>
          )}
        </div>

        {/* Se o produto tiver tamanhos, mando o utilizador para a página do produto
            Se não tiver tamanhos (ex: acessórios), adiciono logo ao carrinho */}
        {hasTamanhos ? (
          <Link to={`/produto/${produto.id}`} className="produto-add-btn" aria-label={`Comprar ${produto.nome}`}>
            Comprar <span className="produto-add-seta" aria-hidden="true">→</span>
          </Link>
        ) : (
         <button type="button" className="produto-add-btn" onClick={handleAdicionarCarrinho} aria-label={`Comprar ${produto.nome}`}>
            Comprar <span className="produto-add-seta" aria-hidden="true">→</span>
         </button>

        )}
      </div>
    </article>
  )
}

export default ProdutoCard;
