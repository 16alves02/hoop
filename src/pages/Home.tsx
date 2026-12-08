import { Link } from "react-router-dom"
import { useState, useEffect } from "react"
import "../styles/Home.css"
import { produtos } from "../data/produtos"
import OptimizedImage from "../components/OptimizedImage"

// Slides principais do hero; mantidos fora do componente para estabilidade.
const optimizeHeroImage = (src: string, width: number, quality: number) => `/.netlify/images?url=${encodeURIComponent(src)}&w=${width}&q=${quality}&fm=webp`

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
  const destaqueProdutos = [...produtos]
    .sort((a, b) => b.preco - a.preco)
    .slice(0, 6)

  return (
    <div className="home-page">

      {/* HERO SLIDER */}
      <section
        className="home-hero"
        aria-label="Coleções em destaque"
        onMouseEnter={() => setHeroHovered(true)}
        onMouseLeave={() => setHeroHovered(false)}
        onFocusCapture={() => setHeroFocused(true)}
        onBlurCapture={event => {
          if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
            setHeroFocused(false)
          }
        }}
      >
        {heroSlides.map((slide, index) => (
          <div
            key={index}
            className={`home-hero-slide ${index === heroIndex ? "active" : ""}`}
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
                  src={slide.imagem}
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
                {index === heroIndex ? (
                  <h1 className="home-titulo">{slide.titulo}</h1>
                ) : (
                  <div className="home-titulo" aria-hidden="true">{slide.titulo}</div>
                )}
                <p className="home-subtitulo">{slide.subtitulo}</p>
                <Link to={slide.link} className="home-btn">
                  {slide.cta}
                </Link>
              </div>
            </div>
          </div>
        ))}

        {/* Pontinhos do slider */}
        <div className="hero-dots">
          {heroSlides.map((_, index) => (
            <button
              key={index}
              type="button"
              className={`hero-dot ${index === heroIndex ? "active" : ""}`}
              onClick={() => setHeroIndex(index)}
              aria-label={`Ir para slide ${index + 1}`}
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

      {/* PRODUTOS EM DESTAQUE */}
      <section className="home-destaques">
        <div className="home-container">
          <h2 className="destaques-titulo">Produtos em Destaque</h2>

          <div className="destaques-grid">
            {destaqueProdutos.map(produto => (
              <Link
                to={`/produto/${produto.id}`}
                key={produto.id}
                className="destaque-card"
              >
                <OptimizedImage
                  src={produto.imagens[0]}
                  alt={produto.nome}
                  width={600}
                  height={600}
                  loading="lazy"
                  decoding="async"
                  className="destaque-img"
                  sizes="(max-width: 768px) 76vw, (max-width: 1200px) 45vw, 30vw"
                />

                <div className="destaque-info">
                  <h3>{produto.jogador || produto.nome}</h3>
                  {produto.equipa && <p>{produto.equipa}</p>}
                  <p className="destaque-preco">€{produto.preco.toFixed(2)}</p>
                </div>
              </Link>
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
      <section className="home-promo">
        <div className="home-container">
          <h2>Coleção Exclusiva 2026</h2>
          <p>Camisolas vintage, edições limitadas e o melhor do basquetebol</p>
          <Link to="/produtos" className="home-btn">
            Comprar Agora
          </Link>
        </div>
      </section>
    </div>
  )
}

export default Home;