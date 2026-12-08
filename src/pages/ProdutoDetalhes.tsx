import { Link, Navigate, useParams } from "react-router-dom"
import { useContext, useRef, useState } from "react"
import { produtos } from "../data/produtos"
import type { Produto } from "../data/produtos"
import { CarrinhoContext } from "../context/CarrinhoContext"
import { FavoritosContext } from "../context/FavoritosContext"
import { AuthContext } from "../context/AuthContextValue"
import { ToastContext } from "../context/ToastContext"
import "../styles/Produtos.css"
import "../styles/ProdutoDetalhes.css"
import "../styles/Checkout.css"
import OptimizedImage from "../components/OptimizedImage"
import ProdutoCard from "../components/ProdutoCard"
import { FaHeart, FaRegHeart } from "react-icons/fa6"
import { corParaCss } from "../context/productFilters"
import { formatPreco, descontoPercentagem } from "../utils/preco"

type Review = NonNullable<Produto["reviews"]>[number]

function estrelasValidas(valor: number): number {
  return Math.min(5, Math.max(1, Math.round(valor)))
}

function ProdutoDetalhesContent({ id }: { id: string | undefined }) {
  // IDs canónicos são inteiros decimais sem zeros à esquerda nem notações.
  const idCanonico = id !== undefined && /^\d+$/.test(id) ? String(Number(id)) : null
  const produto: Produto | undefined = idCanonico
    ? produtos.find(p => p.id === Number(idCanonico))
    : undefined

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
  const grupoTamanhosRef = useRef<HTMLDivElement>(null)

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
  const [erroComentario, setErroComentario] = useState(false)
  const [nomeReviewer, setNomeReviewer] = useState(auth?.user?.nome || "Anónimo")

  // Forma não-canónica de um ID válido (ex.: /produto/01) → forma canónica.
  if (idCanonico && id !== idCanonico && produto) {
    return <Navigate to={`/produto/${idCanonico}`} replace />
  }

  // Se o produto não existir, página de não-encontrado com saída.
  if (!produto) {
    return (
      <div className="produto-nao-encontrado">
        <h1>Produto não encontrado</h1>
        <p>O produto que procuras não existe ou já não está disponível no catálogo.</p>
        <Link to="/produtos" className="produto-add-btn-detalhes">
          Ver a coleção completa <span aria-hidden="true">→</span>
        </Link>
      </div>
    )
  }

  // Verifico se o produto tem tamanhos
  const temTamanhos =
    Array.isArray(produto.tamanhos) && produto.tamanhos.length > 0

  // Verifico se já está nos favoritos
  const isFavorito = estaNosFavoritos(produto.id)

  const desconto = descontoPercentagem(produto.preco, produto.precoOriginal)
  const poupanca = desconto && produto.precoOriginal ? produto.precoOriginal - produto.preco : null
  const mediaAvaliacoes = reviews.length
    ? reviews.reduce((acc, r) => acc + estrelasValidas(r.estrelas), 0) / reviews.length
    : null
  const relacionados = produtos
    .filter(p => p.id !== produto.id && p.tipo === produto.tipo)
    .slice(0, 4)
  const metaDetalhes = [
    produto.marca && ["Marca", produto.marca],
    produto.jogador && ["Jogador", produto.jogador],
    produto.equipa && ["Equipa", produto.equipa],
    ["Categoria", produto.categoria],
    produto.genero && ["Género", produto.genero.charAt(0).toUpperCase() + produto.genero.slice(1)],
  ].filter((item): item is [string, string] => Boolean(item))

  // Adicionar ao carrinho
  const handleAdicionar = () => {
    // Se o produto tem tamanhos, obrigo a escolher um
    if (temTamanhos) {
      if (!tamanhoSelecionado) {
        setErroTamanho(true)
        addToast("Por favor, seleciona um tamanho.", "error")
        grupoTamanhosRef.current?.focus()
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
      setErroComentario(true)
      addToast("Escreve um comentário antes de enviar.", "error")
      return
    }

    const novaReview: Review = {
      nome: nomeReviewer.trim() || "Anónimo",
      estrelas: estrelasValidas(novaEstrelas),
      comentario: novoComentario.trim(),
      data: new Date().toLocaleDateString("pt-PT"),
    }

    // Adiciono a nova review ao topo
    atualizarReviews(prev => [novaReview, ...prev])

    addToast("Obrigado pela tua avaliação!", "success")
    setNovoComentario("")
    setErroComentario(false)
    setNovaEstrelas(5)
  }

  return (
    <div className="produto-detalhes-page">

      {/* Breadcrumbs */}
      <nav className="produto-breadcrumbs" aria-label="Caminho de navegação">
        <ol>
          <li><Link to="/">Início</Link></li>
          <li><Link to="/produtos">Produtos</Link></li>
          <li aria-current="page">{produto.nome}</li>
        </ol>
      </nav>

      {/*  GALERIA + INFO  */}
      <div className="produto-detalhes-container">

        {/* Galeria de imagens */}
        <div className="produto-detalhes-galeria">
          <div className="produto-detalhes-imagem-wrap">
            <OptimizedImage
              src={produto.imagens[imagemAtiva] ?? ""}
              alt={`${produto.nome} - imagem ${imagemAtiva + 1} de ${produto.imagens.length}`}
              width={900}
              height={900}
              widths={[480, 640, 960]}
              sizes="(max-width: 992px) 90vw, 48vw"
              quality={72}
              fetchPriority="high"
              decoding="async"
              className="produto-detalhes-imagem-principal"
            />
            {produto.imagens.length > 1 && (
              <span className="produto-galeria-contador" aria-hidden="true">
                {imagemAtiva + 1} / {produto.imagens.length}
              </span>
            )}
          </div>
          <p className="sr-only" aria-live="polite">
            Imagem {imagemAtiva + 1} de {produto.imagens.length}
          </p>

          <div className="produto-detalhes-miniaturas">
            {produto.imagens.map((img, i) => (
              <button
                key={img}
                type="button"
                className="produto-detalhes-miniatura-botao"
                aria-label={`Ver imagem ${i + 1} de ${produto.imagens.length} de ${produto.nome}`}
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
          {/* Painel de compra (fixo em desktop via CSS) */}
          <div className="produto-compra">
            <div className="produto-card-selos produto-detalhes-selos">
              {produto.promocao && (
                <span className="produto-sale-badge">{desconto ? `-${desconto}%` : "Promoção"}</span>
              )}
              {produto.novidade && <span className="produto-new-badge">Novo</span>}
            </div>
            <p className="produto-eyebrow">{produto.categoria}</p>
            <h1>{produto.nome}</h1>
            {produto.equipa && <p className="produto-equipa">{produto.equipa}</p>}

            {mediaAvaliacoes !== null && (
              <p className="produto-avaliacao-resumo">
                <span aria-hidden="true">★ {mediaAvaliacoes.toFixed(1)}</span>
                <a href="#avaliacoes">
                  {reviews.length} {reviews.length === 1 ? "avaliação" : "avaliações"}
                </a>
              </p>
            )}

            <div className="produto-preco-bloco">
              <p className="produto-preco">
                {formatPreco(produto.preco)}
                {desconto && produto.precoOriginal && (
                  <s className="produto-card-preco-original">{formatPreco(produto.precoOriginal)}</s>
                )}
              </p>
              {poupanca !== null && poupanca > 0 && (
                <p className="produto-poupanca">Poupas {formatPreco(poupanca)} nesta promoção</p>
              )}
            </div>

            {/* Tamanhos */}
            {temTamanhos && (
              <div
                ref={grupoTamanhosRef}
                tabIndex={-1}
                className="tamanhos"
                role="radiogroup"
                aria-labelledby="tamanhos-titulo"
                aria-describedby={erroTamanho ? "erro-tamanho" : undefined}
              >
                <div className="tamanhos-cabecalho">
                  <h2 id="tamanhos-titulo">Escolhe o tamanho</h2>
                  <Link to="/guia-de-tamanhos" className="tamanhos-guia">Guia de tamanhos</Link>
                </div>

                <div className="tamanhos-lista">
                  {produto.tamanhos!.map(t => (
                    <button
                      type="button"
                      key={t}
                      role="radio"
                      aria-checked={tamanhoSelecionado === t}
                      className={tamanhoSelecionado === t ? "ativo" : ""}
                      onClick={() => {
                        setTamanhoSelecionado(t)
                        setErroTamanho(false)
                      }}
                    >
                      {t}
                    </button>
                  ))}
                </div>

                <p className="tamanhos-selecionado" aria-live="polite">
                  {tamanhoSelecionado ? `Tamanho selecionado: ${tamanhoSelecionado}` : "Nenhum tamanho selecionado"}
                </p>
                {erroTamanho && <p id="erro-tamanho" className="erro-tamanho" role="alert">Seleciona um tamanho.</p>}
              </div>
            )}

            {/* Botão adicionar ao carrinho + favoritos */}
            <div className="produto-acoes">
              <button type="button" onClick={handleAdicionar} className="produto-add-btn-detalhes">
                Adicionar ao Carrinho <span className="produto-add-seta" aria-hidden="true">→</span>
              </button>
              <button type="button" onClick={toggleFavorito} className="favorito-btn-detalhes" aria-pressed={isFavorito}>
                {isFavorito ? <FaHeart aria-hidden="true" /> : <FaRegHeart aria-hidden="true" />}
                {isFavorito ? " Remover dos Favoritos" : " Adicionar aos Favoritos"}
              </button>
            </div>

            <ul className="produto-garantias">
              <li>Produto demonstrativo de projeto académico</li>
              <li>Sem pagamentos reais nem envios</li>
            </ul>
          </div>

          {/* Ficha do produto */}
          <section className="produto-ficha-seccao" aria-labelledby="ficha-titulo">
            <p className="produto-eyebrow">Especificações</p>
            <h2 id="ficha-titulo">Detalhes do produto</h2>
            <dl className="produto-ficha">
              {metaDetalhes.map(([rotulo, valor]) => (
                <div key={rotulo} className="produto-ficha-linha">
                  <dt>{rotulo}</dt>
                  <dd>{valor}</dd>
                </div>
              ))}
              {produto.cores && produto.cores.length > 0 && (
                <div className="produto-ficha-linha">
                  <dt>Cores</dt>
                  <dd className="produto-ficha-cores">
                    {produto.cores.map(cor => (
                      <span key={cor} className="produto-ficha-cor">
                        <span className="produto-card-cor" style={{ backgroundColor: corParaCss(cor) }} aria-hidden="true" />
                        {cor}
                      </span>
                    ))}
                  </dd>
                </div>
              )}
            </dl>
          </section>

          {/* Descrição */}
          <div className="produto-descricao">
            <p className="produto-eyebrow">Sobre este produto</p>
            <h2>Descrição</h2>
            <p>{produto.descricao}</p>
          </div>
        </div>
      </div>

      {/* Barra de compra persistente (mobile) */}
      <div className="produto-cta-barra">
        <div className="produto-cta-barra-preco">
          <span>{produto.nome}</span>
          <strong>{formatPreco(produto.preco)}</strong>
        </div>
        <button type="button" onClick={handleAdicionar} className="produto-add-btn-detalhes produto-cta-barra-btn">
          Adicionar <span className="produto-add-seta" aria-hidden="true">→</span>
        </button>
      </div>

      {/*  REVIEWS  */}
      <div className="reviews-seccao" id="avaliacoes">
        <p className="produto-eyebrow">Comunidade HOOP</p>
        <h2>Avaliações</h2>

        {/* Formulário nova review */}
        <div className="reviews-nova">
          <h3>Deixa a tua avaliação</h3>
          <p>As avaliações são apenas demonstrativas e ficam em memória nesta página; desaparecem quando saíres do produto ou atualizares o site.</p>

          <form onSubmit={submeterReview} noValidate>
            {/* Estrelas clicáveis */}
            <div className="reviews-campo">
              <span id="rotulo-classificacao" className="reviews-rotulo">Classificação</span>
              <div className="reviews-estrelas-input" role="radiogroup" aria-labelledby="rotulo-classificacao">
                {[1, 2, 3, 4, 5].map(s => (
                  <button
                    key={s}
                    type="button"
                    role="radio"
                    aria-checked={novaEstrelas === s}
                    className={`estrela ${s <= novaEstrelas ? "ativa" : ""}`}
                    onClick={() => setNovaEstrelas(s)}
                    aria-label={`${s} ${s === 1 ? "estrela" : "estrelas"}`}
                  >
                    {s <= novaEstrelas ? "★" : "☆"}
                  </button>
                ))}
              </div>
            </div>

            <div className="reviews-campo">
              <label htmlFor="review-nome">O teu nome (opcional)</label>
              <input
                id="review-nome"
                type="text"
                autoComplete="name"
                placeholder="O teu nome (opcional)"
                value={nomeReviewer}
                onChange={e => setNomeReviewer(e.target.value)}
              />
            </div>

            <div className="reviews-campo">
              <label htmlFor="review-comentario">A tua avaliação escrita</label>
              <textarea
                id="review-comentario"
                placeholder="Escreve aqui a tua opinião..."
                value={novoComentario}
                onChange={e => {
                  setNovoComentario(e.target.value)
                  setErroComentario(false)
                }}
                rows={5}
                required
                aria-invalid={erroComentario}
                aria-describedby={erroComentario ? "erro-comentario" : undefined}
              />
              {erroComentario && <p id="erro-comentario" className="erro-tamanho" role="alert">Escreve um comentário antes de enviar.</p>}
            </div>

            <button type="submit" className="checkout-btn">
              Enviar Avaliação
            </button>
          </form>
        </div>

        {/* Lista de reviews */}
        <div className="reviews-lista">
          {reviews.length > 0 ? (
            reviews.map((r, i) => (
              <div key={`${r.nome}-${r.data}-${i}`} className="review-item">
                <div className="review-header">
                  <strong>{r.nome}</strong>
                  <span className="review-data">{r.data}</span>
                </div>

                <div className="review-estrelas" role="img" aria-label={`Avaliação: ${estrelasValidas(r.estrelas)} de 5 estrelas`}>
                  {"★".repeat(estrelasValidas(r.estrelas))}{"☆".repeat(5 - estrelasValidas(r.estrelas))}
                </div>

                <p className="review-comentario">{r.comentario}</p>
              </div>
            ))
          ) : (
            <p>Ainda não há avaliações. Sê o primeiro!</p>
          )}
        </div>
      </div>

      {/* Produtos relacionados */}
      {relacionados.length > 0 && (
        <section className="produto-relacionados" aria-labelledby="relacionados-titulo">
          <div className="produto-relacionados-cabecalho">
            <div>
              <p className="produto-eyebrow">Continua a explorar</p>
              <h2 id="relacionados-titulo">Também podes gostar</h2>
            </div>
            <Link to="/produtos" className="produto-relacionados-link">
              Ver coleção completa <span className="produto-add-seta" aria-hidden="true">→</span>
            </Link>
          </div>
          <div className="produtos-grid card-grid">
            {relacionados.map(relacionado => (
              <ProdutoCard key={relacionado.id} produto={relacionado} />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}

function ProdutoDetalhes() {
  const { id } = useParams<{ id: string }>()
  return <ProdutoDetalhesContent key={id} id={id} />
}

export default ProdutoDetalhes;
