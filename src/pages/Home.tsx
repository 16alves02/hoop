import { Link, useNavigate } from "react-router-dom"
import { useState, useEffect, useMemo, useRef } from "react"
import "../styles/Home.css"
import "../styles/Produtos.css"
import { produtos } from "../data/produtos"
import ProdutoCard from "../components/ProdutoCard"
import { optimizedImageUrl } from "../utils/imageCdn"
import { derivarTamanhos } from "../context/productFilters"

// Slides principais do hero; mantidos fora do componente para estabilidade.
const optimizeHeroImage = (src: string, width: number, quality: number) => optimizedImageUrl(src, width, quality)

const heroSlides = [
    {
      titulo: "Camisolas Icónicas da NBA",
      subtitulo: "Revive as lendas do basquetebol com autenticidade",
      cta: "Ver Camisolas",
      link: "/produtos?tipo=camisola",
      imagem: "/img/hero-camisolas.png"
    },
    {
      titulo: "Sapatilhas de Performance",
      subtitulo: "Mamba mentality, Jordan legacy e mais",
      cta: "Explorar Sapatilhas",
      link: "/produtos?tipo=sapatilhas",
      imagem: "/img/hero-sapatilhas.png"
    },
    {
      titulo: "Coleção Exclusiva HOOP",
      subtitulo: "Qualidade premium para jogadores e colecionadores",
      cta: "Ver Todos os Produtos",
      link: "/produtos",
      imagem: "/img/hero-geral.png"
    }
  ]

const categoriasCampanha = [
  {
    titulo: "Camisolas",
    texto: "Lendas da NBA e clássicos vintage",
    link: "/produtos?tipo=camisola",
    tipo: "camisola",
    imagem: "/img/hero-camisolas.png",
    classe: "campanha-camisolas",
  },
  {
    titulo: "Sapatilhas",
    texto: "Performance dentro e fora do campo",
    link: "/produtos?tipo=sapatilhas",
    tipo: "sapatilhas",
    imagem: "/img/hero-sapatilhas.png",
    classe: "campanha-sapatilhas",
  },
  {
    titulo: "Equipamento",
    texto: "Seleção Portugal e treino diário",
    link: "/produtos?tipo=equipamento",
    tipo: "equipamento",
    imagem: "/img/hero-geral.png",
    classe: "campanha-equipamento",
  },
]

// Atalhos do hero derivados do catalogo: so tamanhos que existem mesmo.
const tamanhosCatalogo = derivarTamanhos(produtos)
const atalhosHero = [
  ...(tamanhosCatalogo.roupa.includes("M") ? [{ rotulo: "Camisolas M", link: "/produtos?tipo=camisola&tamanho=M" }] : []),
  ...(tamanhosCatalogo.roupa.includes("L") ? [{ rotulo: "Camisolas L", link: "/produtos?tipo=camisola&tamanho=L" }] : []),
  ...(tamanhosCatalogo.calcado.includes("42") ? [{ rotulo: "Sapatilhas 42", link: "/produtos?tipo=sapatilhas&tamanho=42" }] : []),
  ...(tamanhosCatalogo.calcado.includes("43") ? [{ rotulo: "Sapatilhas 43", link: "/produtos?tipo=sapatilhas&tamanho=43" }] : []),
  { rotulo: "Promoções", link: "/produtos?promocao=sim" },
  { rotulo: "Novidades", link: "/produtos?novidade=sim" },
]

function Home() {
  const navigate = useNavigate()
  const pesquisarHero = (evento: React.FormEvent<HTMLFormElement>) => {
    evento.preventDefault()
    const termo = new FormData(evento.currentTarget).get("termo")?.toString().trim()
    if (termo) navigate(`/pesquisa/${encodeURIComponent(termo)}`)
  }
  // Índice do slide atual do hero
  const [heroIndex, setHeroIndex] = useState(0)
  const [heroPaused, setHeroPaused] = useState(false)
  const [heroHovered, setHeroHovered] = useState(false)
  const [heroFocused, setHeroFocused] = useState(false)
  const [reducedMotion, setReducedMotion] = useState(false)
  const pageRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)")
    const updateMotionPreference = () => setReducedMotion(mediaQuery.matches)
    updateMotionPreference()
    mediaQuery.addEventListener("change", updateMotionPreference)
    return () => mediaQuery.removeEventListener("change", updateMotionPreference)
  }, [])

  // Pausa a rotação quando o utilizador interage ou prefere movimento reduzido.
  useEffect(() => {
    if (reducedMotion || heroPaused || heroHovered || heroFocused) return
    const interval = setInterval(() => {
      setHeroIndex(prev => (prev + 1) % heroSlides.length)
    }, 10000)
    return () => clearInterval(interval)
  }, [heroIndex, reducedMotion, heroPaused, heroHovered, heroFocused])


  // Destaques por procura: promocoes e novidades primeiro, sem prova inventada.
  const destaqueProdutos = useMemo(
    () => [...produtos]
      .sort((a, b) =>
        Number(Boolean(b.promocao)) - Number(Boolean(a.promocao)) ||
        Number(Boolean(b.novidade)) - Number(Boolean(a.novidade)) ||
        a.id - b.id,
      )
      .slice(0, 6),
    [],
  )

  // Numeros reais do catalogo, calculados a partir dos dados da loja.
  const catalogo = useMemo(() => {
    const contagemMarcas = new Map<string, number>()
    produtos.forEach(produto => {
      if (produto.marca) contagemMarcas.set(produto.marca, (contagemMarcas.get(produto.marca) ?? 0) + 1)
    })
    const marcas = [...contagemMarcas.entries()]
      .map(([nome, total]) => ({ nome, total }))
      .sort((a, b) => b.total - a.total || a.nome.localeCompare(b.nome, "pt-PT"))

    return {
      totalProdutos: produtos.length,
      totalMarcas: marcas.length,
      totalCategorias: new Set(produtos.map(produto => produto.categoria)).size,
      totalNovidades: produtos.filter(produto => produto.novidade).length,
      totalPromocoes: produtos.filter(produto => produto.promocao).length,
      marcas,
      contarTipo: (tipo: string) => produtos.filter(produto => produto.tipo === tipo).length,
    }
  }, [])

  // Imagem editorial reutiliza fotografia real de um produto do catalogo.
  const produtoEditorial = useMemo(
    () => produtos.find(produto => produto.tipo === "sapatilhas" && produto.imagens.length > 0),
    [],
  )

  const marqueeItens = [
    "Loja demonstrativa académica",
    "Cartões de teste apenas",
    `Catálogo com ${catalogo.totalProdutos} produtos`,
    `${catalogo.totalMarcas} marcas no catálogo`,
    `${catalogo.totalPromocoes} produtos em promoção`,
    `${catalogo.totalNovidades} novidades`,
  ]

  return (
    <div className="home-page" ref={pageRef}>

      {/* HERO SLIDER */}
      <section
        className="home-hero"
        aria-label="Coleções em destaque"
        aria-roledescription="carrossel"
        onMouseEnter={() => setHeroHovered(true)}
        onMouseLeave={() => setHeroHovered(false)}
        onFocusCapture={() => setHeroFocused(true)}
        onBlurCapture={event => {
          if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
            setHeroFocused(false)
          }
        }}
      >
        {/* Linhas do campo em SVG próprio, para profundidade sem assets novos */}
        <svg className="home-hero-court" viewBox="0 0 1200 600" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
          <circle cx="600" cy="300" r="180" fill="none" stroke="rgba(255,255,255,0.14)" strokeWidth="3" />
          <line x1="600" y1="0" x2="600" y2="600" stroke="rgba(255,255,255,0.10)" strokeWidth="3" />
          <rect x="60" y="150" width="300" height="300" fill="none" stroke="rgba(255,255,255,0.10)" strokeWidth="3" />
          <rect x="840" y="150" width="300" height="300" fill="none" stroke="rgba(255,255,255,0.10)" strokeWidth="3" />
          <path d="M360 150 A 220 220 0 0 1 360 450" fill="none" stroke="rgba(255,255,255,0.10)" strokeWidth="3" />
          <path d="M840 150 A 220 220 0 0 0 840 450" fill="none" stroke="rgba(255,255,255,0.10)" strokeWidth="3" />
        </svg>

        <span className="home-hero-giant" aria-hidden="true">HOOP</span>

        <h1 className="sr-only">HOOP Store - basquetebol, camisolas NBA e sapatilhas</h1>

        {heroSlides.map((slide, index) => (
          <div
            key={index}
            className={`home-hero-slide ${index === heroIndex ? "active" : ""}`}
            role="group"
            aria-roledescription="slide"
            aria-label={`${index + 1} de ${heroSlides.length}: ${slide.titulo}`}
            aria-hidden={index !== heroIndex}
            inert={index !== heroIndex}
          >
            {index === heroIndex && (
              <picture className="home-hero-picture">
                <source
                  media="(max-width: 768px)"
                  srcSet={`${optimizeHeroImage(slide.imagem, 640, 68)} 640w, ${optimizeHeroImage(slide.imagem, 900, 68)} 900w`}
                  sizes="100vw"
                />
                <source
                  media="(min-width: 769px)"
                  srcSet={`${optimizeHeroImage(slide.imagem, 960, 72)} 960w, ${optimizeHeroImage(slide.imagem, 1280, 72)} 1280w, ${optimizeHeroImage(slide.imagem, 1600, 72)} 1600w`}
                  sizes="100vw"
                />
                <img
                  src={optimizeHeroImage(slide.imagem, 1280, 72)}
                  alt=""
                  width={1600}
                  height={900}
                  loading={index === 0 ? "eager" : "lazy"}
                  fetchPriority={index === 0 ? "high" : "auto"}
                  decoding="async"
                  className="home-hero-image"
                  onError={event => {
                    if (event.currentTarget.dataset.originalFallback) return
                    event.currentTarget.dataset.originalFallback = "true"
                    event.currentTarget.src = slide.imagem
                  }}
                />
              </picture>
            )}
            <div className="home-hero-overlay">
              <div className="home-container home-hero-content">
                <h2 className="home-titulo">{slide.titulo}</h2>
                <p className="home-subtitulo">{slide.subtitulo}</p>
                <Link to={slide.link} className="home-btn">
                  {slide.cta}
                </Link>
                <form className="home-hero-pesquisa" role="search" onSubmit={pesquisarHero}>
                  <label className="sr-only" htmlFor={`pesquisa-hero-${index}`}>
                    Pesquisar jogador, equipa ou modelo
                  </label>
                  <input
                    id={`pesquisa-hero-${index}`}
                    name="termo"
                    type="search"
                    placeholder="Procuras um jogador ou modelo?"
                    autoComplete="off"
                    enterKeyHint="search"
                  />
                  <button type="submit">Pesquisar</button>
                </form>
                <nav className="home-hero-atalhos" aria-label="Atalhos por tamanho e categoria">
                  {atalhosHero.map(atalho => (
                    <Link key={atalho.rotulo} to={atalho.link} className="home-hero-atalho">
                      {atalho.rotulo}
                    </Link>
                  ))}
                </nav>
              </div>
            </div>
          </div>
        ))}

        {/* Meta do slide atual, apenas visual */}
        <div className="home-hero-meta" aria-hidden="true">
          <span className="home-hero-meta-index">
            {String(heroIndex + 1).padStart(2, "0")} / {String(heroSlides.length).padStart(2, "0")}
          </span>
          <span className="home-hero-meta-track">
            <span
              className="home-hero-meta-fill"
              style={{ width: `${((heroIndex + 1) / heroSlides.length) * 100}%` }}
            />
          </span>
          <span className="home-hero-meta-label">{heroSlides[heroIndex]?.titulo}</span>
        </div>

        {/* Pontinhos do slider */}
        <div className="hero-dots">
          {heroSlides.map((slide, index) => (
            <button
              key={index}
              type="button"
              className={`hero-dot ${index === heroIndex ? "active" : ""}`}
              onClick={() => setHeroIndex(index)}
              aria-label={`Ir para slide ${index + 1}: ${slide.titulo}`}
              aria-current={index === heroIndex ? "true" : undefined}
            />
          ))}
          <button
            type="button"
            className="hero-pause"
            onClick={() => setHeroPaused(prev => !prev)}
            aria-pressed={heroPaused}
            aria-label={heroPaused ? "Retomar rotação automática" : "Pausar rotação automática"}
            disabled={reducedMotion}
          >
            {heroPaused ? "Retomar" : "Pausar"}
          </button>
        </div>
      </section>

      {/* Faixa de informacao honesta sobre a loja demonstrativa */}
      <section className="home-marquee" aria-label="Informação sobre a loja">
        <div className="home-marquee-viewport">
          <div className="home-marquee-track">
            <ul className="home-marquee-list">
              {marqueeItens.map(item => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <ul className="home-marquee-list" aria-hidden="true">
              {marqueeItens.map(item => (
                <li key={`copia-${item}`}>{item}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* CATEGORIAS COMO CAMPANHA */}
      <section className="home-categorias" aria-labelledby="categorias-titulo">
        <div className="home-container">
          <div className="section-head">
            <h2 id="categorias-titulo" className="section-title">Compra por categoria</h2>
            <div className="section-rule" aria-hidden="true" />
          </div>
          <div className="categorias-grid">
            {categoriasCampanha.map((categoria, index) => (
              <Link key={categoria.titulo} to={categoria.link} className={`categoria-bloco ${categoria.classe}`}>
                <img
                  src={optimizeHeroImage(categoria.imagem, 800, 70)}
                  alt=""
                  width={800}
                  height={600}
                  loading="lazy"
                  decoding="async"
                  className="categoria-bloco-img"
                />
                <span className="categoria-bloco-numero" aria-hidden="true">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="categoria-bloco-texto">
                  <span className="categoria-bloco-titulo">{categoria.titulo}</span>
                  <span className="categoria-bloco-desc">{categoria.texto}</span>
                  <span className="categoria-bloco-meta">
                    {catalogo.contarTipo(categoria.tipo)} produtos no catálogo
                  </span>
                  <span className="categoria-bloco-cta">
                    Explorar
                  </span>
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* EDITORIAL */}
      <section className="home-editorial" aria-labelledby="editorial-titulo">
        <div className="home-container home-editorial-grid">
          <div className="home-editorial-media">
            <img
              src={optimizeHeroImage(produtoEditorial?.imagens[0] ?? "/img/hero-sapatilhas.png", 900, 72)}
              alt={produtoEditorial?.nome ?? "Sapatilhas de basquetebol HOOP"}
              width={900}
              height={900}
              loading="lazy"
              decoding="async"
              className="home-editorial-img"
              onError={event => {
                if (event.currentTarget.dataset.originalFallback) return
                event.currentTarget.dataset.originalFallback = "true"
                event.currentTarget.src = produtoEditorial?.imagens[0] ?? "/img/hero-sapatilhas.png"
              }}
            />
            <svg className="home-editorial-court" viewBox="0 0 400 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
              <circle cx="200" cy="200" r="120" fill="none" stroke="rgba(255,255,255,0.18)" strokeWidth="3" />
              <line x1="200" y1="0" x2="200" y2="400" stroke="rgba(255,255,255,0.12)" strokeWidth="3" />
              <circle cx="200" cy="200" r="10" fill="rgba(255,107,53,0.85)" />
            </svg>
            <span className="home-editorial-badge" aria-hidden="true">HOOP</span>
          </div>

          <div className="home-editorial-texto">
            <h2 id="editorial-titulo" className="section-title">Feito para o jogo</h2>
            <div className="section-rule" aria-hidden="true" />
            <p className="section-lead">
              A HOOP junta camisolas de lendas, sapatilhas de performance e
              equipamento de treino num só catálogo, pensado para jogadores,
              colecionadores e adeptos que vivem o basquetebol todos os dias.
            </p>

            <dl className="home-stats">
              <div className="home-stat">
                <dt>Produtos</dt>
                <dd>{catalogo.totalProdutos}</dd>
              </div>
              <div className="home-stat">
                <dt>Marcas</dt>
                <dd>{catalogo.totalMarcas}</dd>
              </div>
              <div className="home-stat">
                <dt>Categorias</dt>
                <dd>{catalogo.totalCategorias}</dd>
              </div>
              <div className="home-stat">
                <dt>Novidades</dt>
                <dd>{catalogo.totalNovidades}</dd>
              </div>
            </dl>

            <Link to="/produtos" className="home-btn secondary">
              Ver o catálogo
            </Link>
          </div>
        </div>
      </section>

      {/* PRODUTOS EM DESTAQUE */}
      <section className="home-destaques" aria-labelledby="destaques-titulo">
        <div className="home-container">
          <div className="section-head section-head--center">
            <h2 id="destaques-titulo" className="section-title">Produtos em Destaque</h2>
            <div className="section-rule" aria-hidden="true" />
            <p className="section-lead">
              Promoções e novidades primeiro, para encontrares depressa o que
              está a mexer no catálogo.
            </p>
          </div>

          <div className="destaques-grid">
            {destaqueProdutos.map(produto => (
              <ProdutoCard key={produto.id} produto={produto} />
            ))}
          </div>

          <div className="destaques-cta">
            <Link to="/produtos" className="home-btn secondary">
              Ver Todos os Produtos
            </Link>
          </div>
        </div>
      </section>

      {/* BANNER PROMOCIONAL */}
      <section className="home-promo" aria-labelledby="promo-titulo">
        <div className="home-container">
          <h2 id="promo-titulo">Coleção Exclusiva 2026</h2>
          <p>
            Camisolas vintage, edições limitadas e o melhor do basquetebol.
            {catalogo.totalPromocoes > 0
              ? ` Neste momento, ${catalogo.totalPromocoes} produtos têm preço reduzido no catálogo.`
              : ""}
          </p>
          <Link to="/produtos" className="home-btn home-btn-promo">
            Comprar Agora
          </Link>
        </div>
      </section>

      {/* MARCAS DO CATALOGO */}
      <section className="home-marcas" aria-labelledby="marcas-titulo">
        <div className="home-container">
          <div className="section-head section-head--center">
            <h2 id="marcas-titulo" className="section-title">Presentes no catálogo</h2>
            <div className="section-rule" aria-hidden="true" />
          </div>
          <ul className="home-marcas-lista">
            {catalogo.marcas.map(marca => (
              <li key={marca.nome} className="home-marca">
                <span className="home-marca-nome">{marca.nome}</span>
                <span className="home-marca-total">
                  {marca.total} {marca.total === 1 ? "produto" : "produtos"}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  )
}

export default Home;
