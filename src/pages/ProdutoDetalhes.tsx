import { useParams } from "react-router-dom"
import { useContext, useEffect, useState } from "react"
import { produtos } from "../data/produtos"
import type { Produto } from "../data/produtos"
import { CarrinhoContext } from "../context/CarrinhoContext"
import { FavoritosContext } from "../context/FavoritosContext"
import { AuthContext } from "../context/AuthContextValue"
import { ToastContext } from "../context/ToastContext"
import "../styles/ProdutoDetalhes.css"
import OptimizedImage from "../components/OptimizedImage"
import { FaHeart, FaRegHeart } from "react-icons/fa6"

interface Review {
  nome: string
  estrelas: number
  comentario: string
  data: string
}

function ProdutoDetalhesContent({ id }: { id: string | undefined }) {
  // Procuro o produto pelo ID
  const produto: Produto | undefined = produtos.find(p => p.id === Number(id))

  useEffect(() => {
    if (!produto) return

    const previousTitle = document.title
    document.title = `${produto.nome} | HOOP`

    return () => {
      document.title = previousTitle
    }
  }, [produto])

  // Contextos principais: carrinho, favoritos, auth e toasts
  const { adicionarProduto } = useContext(CarrinhoContext)
  const { adicionarFavorito, removerFavorito, estaNosFavoritos } = useContext(FavoritosContext)
  const auth = useContext(AuthContext)
  const { addToast } = useContext(ToastContext)

  // Estado da galeria de imagens
  const [imagemAtiva, setImagemAtiva] = useState(0)

  // Estado do tamanho selecionado
  const [tamanhoSelecionado, setTamanhoSelecionado] = useState<string>()
  const [erroTamanho, setErroTamanho] = useState(false)

  // Estado das reviews
  const [reviewsByProduct, setReviewsByProduct] = useState<Record<number, Review[]>>({})
  const reviews = produto
    ? reviewsByProduct[produto.id] ?? produto.reviews ?? []
    : []

  const atualizarReviews = (updater: (current: Review[]) => Review[]) => {
    if (!produto) return

    setReviewsByProduct(previous => ({
      ...previous,
      [produto.id]: updater(previous[produto.id] ?? produto.reviews ?? []),
    }))
  }
  const [novaEstrelas, setNovaEstrelas] = useState(5)
  const [novoComentario, setNovoComentario] = useState("")
  const [nomeReviewer, setNomeReviewer] = useState(auth?.user?.nome || "Anónimo")

  // Se o produto não existir, mostro mensagem simples
  if (!produto) {
    return <p className="text-center">Produto não encontrado.</p>
  }

  // Verifico se o produto tem tamanhos
  const temTamanhos =
    Array.isArray(produto.tamanhos) && produto.tamanhos.length > 0

  // Verifico se já está nos favoritos
  const isFavorito = estaNosFavoritos(produto.id)

  // Adicionar ao carrinho
  const handleAdicionar = () => {
    // Se o produto tem tamanhos, obrigo a escolher um
    if (temTamanhos) {
      if (!tamanhoSelecionado) {
        setErroTamanho(true)
        addToast("Por favor, seleciona um tamanho.", "error")
        return
      }
      const adicionado = adicionarProduto(produto, tamanhoSelecionado)
      if (!adicionado) {
        addToast("Limite de 99 unidades deste tamanho atingido.", "error")
        return
      }
    } else if (!adicionarProduto(produto)) {
      addToast("Limite de 99 unidades deste produto atingido.", "error")
      return
    }

    addToast("Produto adicionado ao carrinho!", "success")
    setErroTamanho(false)
  }

  // Adicionar ou remover dos favoritos
  const toggleFavorito = () => {
    if (isFavorito) {
      removerFavorito(produto.id)
      addToast("Removido dos favoritos", "info")
    } else {
      adicionarFavorito(produto)
      addToast("Adicionado aos favoritos", "success")
    }
  }

  // Submeter nova review
  const submeterReview = (e: React.FormEvent) => {
    e.preventDefault()

    if (!novoComentario.trim()) {
      addToast("Escreve um comentário antes de enviar.", "error")
      return
    }

    const novaReview: Review = {
      nome: nomeReviewer.trim() || "Anónimo",
      estrelas: novaEstrelas,
      comentario: novoComentario.trim(),
      data: new Date().toLocaleDateString("pt-PT"),
    }

    // Adiciono a nova review ao topo
    atualizarReviews(prev => [novaReview, ...prev])

    addToast("Obrigado pela tua avaliação!", "success")
    setNovoComentario("")
    setNovaEstrelas(5)
  }

  return (
    <div className="produto-detalhes-page">

      {/*  GALERIA + INFO  */}
      <div className="produto-detalhes-container">

        {/* Galeria de imagens */}
        <div className="produto-detalhes-galeria">
          <OptimizedImage
            src={produto.imagens[imagemAtiva]}
            alt={produto.nome}
            width={900}
            height={900}
            widths={[480, 640, 960, 1280]}
            sizes="(max-width: 992px) 90vw, 48vw"
            quality={72}
            fetchPriority="high"
            decoding="async"
            className="produto-detalhes-imagem-principal"
          />

          <div className="produto-detalhes-miniaturas">
            {produto.imagens.map((img, i) => (
              <button
                key={i}
                type="button"
                className="produto-detalhes-miniatura-botao"
                aria-label={`Ver imagem ${i + 1} de ${produto.nome}`}
                aria-pressed={i === imagemAtiva}
                onClick={() => setImagemAtiva(i)}
              >
              <OptimizedImage
                src={img}
                alt=""
                width={120}
                height={120}
                widths={[120, 240]}
                sizes="100px"
                quality={68}
                loading="lazy"
                decoding="async"
                className={`produto-detalhes-miniatura ${i === imagemAtiva ? "ativa" : ""}`}
              />
              </button>
            ))}
          </div>
        </div>

        {/* Informação do produto */}
        <div className="produto-detalhes-info">
          <h1>{produto.nome}</h1>
          {produto.equipa && <p className="produto-equipa">{produto.equipa}</p>}
          <p className="produto-preco">€{produto.preco.toFixed(2)}</p>

          {/* Botão de favoritos */}
          <button type="button" onClick={toggleFavorito} className="favorito-btn-detalhes" aria-pressed={isFavorito}>
            {isFavorito ? <FaHeart aria-hidden="true" /> : <FaRegHeart aria-hidden="true" />}
            {isFavorito ? " Remover dos Favoritos" : " Adicionar aos Favoritos"}
          </button>

          {/* Tamanhos */}
          {temTamanhos && (
            <div className="tamanhos" role="group" aria-labelledby="tamanhos-titulo" aria-describedby={erroTamanho ? "erro-tamanho" : undefined} aria-invalid={erroTamanho}>
              <h2 id="tamanhos-titulo">Escolhe o tamanho:</h2>

              <div className="tamanhos-lista">
                {produto.tamanhos!.map(t => (
                  <button
                    type="button"
                    key={t}
                    className={tamanhoSelecionado === t ? "ativo" : ""}
                    aria-pressed={tamanhoSelecionado === t}
                    onClick={() => {
                      setTamanhoSelecionado(t)
                      setErroTamanho(false)
                    }}
                  >
                    {t}
                  </button>
                ))}
              </div>

              {erroTamanho && <p id="erro-tamanho" className="erro-tamanho" role="alert">Seleciona um tamanho.</p>}
            </div>
          )}

          {/* Botão adicionar ao carrinho */}
          <button type="button" onClick={handleAdicionar} className="produto-add-btn-detalhes">
            Adicionar ao Carrinho
          </button>

          {/* Descrição */}
          <div className="produto-descricao">
            <h2>Descrição</h2>
            <p>{produto.descricao}</p>
          </div>
        </div>
      </div>

      {/*  REVIEWS  */}
      <div className="reviews-seccao">
        <h2>Avaliações</h2>

        {/* Formulário nova review */}
        <div className="reviews-nova">
          <h3>Deixa a tua avaliação</h3>
          <p role="note">As avaliações são apenas demonstrativas e ficam em memória nesta página; desaparecem quando saíres do produto ou atualizares o site.</p>

          <form onSubmit={submeterReview}>
            {/* Estrelas clicáveis */}
            <div className="reviews-estrelas-input" role="group" aria-label="Classificação da avaliação">
              {[1, 2, 3, 4, 5].map(s => (
                <button
                  key={s}
                  type="button"
                  className={`estrela ${s <= novaEstrelas ? "ativa" : ""}`}
                  onClick={() => setNovaEstrelas(s)}
                  aria-label={`${s} ${s === 1 ? "estrela" : "estrelas"}`}
                  aria-pressed={novaEstrelas === s}
                >
                  ★
                </button>
              ))}
            </div>

            <input
              type="text"
              aria-label="O teu nome (opcional)"
              placeholder="O teu nome (opcional)"
              value={nomeReviewer}
              onChange={e => setNomeReviewer(e.target.value)}
            />

            <textarea
              aria-label="A tua avaliação escrita"
              placeholder="Escreve aqui a tua opinião..."
              value={novoComentario}
              onChange={e => setNovoComentario(e.target.value)}
              rows={5}
              required
            />

            <button type="submit" className="checkout-btn">
              Enviar Avaliação
            </button>
          </form>
        </div>

        {/* Lista de reviews */}
        <div className="reviews-lista">
          {reviews.length > 0 ? (
            reviews.map((r, i) => (
              <div key={i} className="review-item">
                <div className="review-header">
                  <strong>{r.nome}</strong>
                  <span className="review-data">{r.data}</span>
                </div>

                <div className="review-estrelas" role="img" aria-label={`Avaliação: ${r.estrelas} de 5 estrelas`}>
                  {"★".repeat(r.estrelas)}{"☆".repeat(5 - r.estrelas)}
                </div>

                <p className="review-comentario">{r.comentario}</p>
              </div>
            ))
          ) : (
            <p>Ainda não há avaliações. Sê o primeiro!</p>
          )}
        </div>
      </div>
    </div>
  )
}

function ProdutoDetalhes() {
  const { id } = useParams<{ id: string }>()
  return <ProdutoDetalhesContent key={id} id={id} />
}

export default ProdutoDetalhes;