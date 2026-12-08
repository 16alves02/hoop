import { Link } from "react-router-dom"
import { useState, useEffect, useMemo } from "react"
import "../styles/Home.css"
import { produtos } from "../data/produtos"
import ProdutoCard from "../components/ProdutoCard"
import { optimizedImageUrl } from "../utils/imageCdn"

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
    imagem: "/img/hero-camisolas.png",
    classe: "campanha-camisolas",
  },
  {
    titulo: "Sapatilhas",
    texto: "Performance dentro e fora do campo",
    link: "/produtos?tipo=sapatilhas",
    imagem: "/img/hero-sapatilhas.png",
    classe: "campanha-sapatilhas",
  },
  {
    titulo: "Equipamento",
    texto: "Seleção Portugal e treino diário",
    link: "/produtos?tipo=equipamento",
    imagem: "/img/hero-geral.png",
    classe: "campanha-equipamento",
  },
]

function Home() {
  // Índice do slide atual do hero
  const [heroIndex, setHeroIndex] = useState(0)
  const [heroPaused, setHeroPaused] = useState(false)
  const [heroHovered, setHeroHovered] = useState(false)
  const [heroFocused, setHeroFocused] = useState(false)
  const [reducedMotion, setReducedMotion] = useState(false)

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

  // Produtos em destaque - escolho os mais caros para dar um ar premium
  const destaqueProdutos = useMemo(
    () => [...produtos].sort((a, b) => b.preco - a.preco || a.id - b.id).slice(0, 6),
    [],
  )

  return (
    <div className="home-page">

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

        <h1 className="sr-only">HOOP Store — basquetebol, camisolas NBA e sapatilhas</h1>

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
              <div className="home-container">
                <p className="home-hero-kicker" aria-hidden="true">HOOP Store</p>
                <h2 className="home-titulo">{slide.titulo}</h2>
                <p className="home-subtitulo">{slide.subtitulo}</p>
                <Link to={slide.link} className="home-btn">
                  {slide.cta} <span className="home-btn-seta" aria-hidden="true">→</span>
                </Link>
              </div>
            </div>
          </div>
        ))}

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

      {/* CATEGORIAS COMO CAMPANHA */}
      <section className="home-categorias" aria-labelledby="categorias-titulo">
        <div className="home-container">
          <h2 id="categorias-titulo" className="destaques-titulo">Compra por categoria</h2>
          <div className="categorias-grid">
            {categoriasCampanha.map(categoria => (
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
                <span className="categoria-bloco-texto">
                  <span className="categoria-bloco-titulo">{categoria.titulo}</span>
                  <span className="categoria-bloco-desc">{categoria.texto}</span>
                  <span className="categoria-bloco-cta">
                    Explorar <span className="home-btn-seta" aria-hidden="true">→</span>
                  </span>
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* PRODUTOS EM DESTAQUE */}
      <section className="home-destaques">
        <div className="home-container">
          <h2 className="destaques-titulo">Produtos em Destaque</h2>

          <div className="destaques-grid">
            {destaqueProdutos.map(produto => (
              <ProdutoCard key={produto.id} produto={produto} />
            ))}
          </div>

          <div className="destaques-cta">
            <Link to="/produtos" className="home-btn secondary">
              Ver Todos os Produtos <span className="home-btn-seta" aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </section>

      {/* BANNER PROMOCIONAL */}
      <section className="home-promo">
        <div className="home-container">
          <h2>Coleção Exclusiva 2026</h2>
          <p>Camisolas vintage, edições limitadas e o melhor do basquetebol</p>
          <Link to="/produtos" className="home-btn">
            Comprar Agora <span className="home-btn-seta" aria-hidden="true">→</span>
          </Link>
        </div>
      </section>
    </div>
  )
}

export default Home;
