import { Link } from "react-router-dom"
import { useState, useEffect, useRef } from "react"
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
      link: "/produtos?tipo=sapatilha",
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
  const hasMountedRef = useRef(false)
  const initialSlideRef = useRef<HTMLDivElement | null>(null)

  // Remove a classe de entrada depois da primeira pintura sem provocar um render extra.
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      hasMountedRef.current = true
      initialSlideRef.current?.classList.remove("initial")
    })
    return () => cancelAnimationFrame(frame)
  }, [])

  // Slider automático - troca de slide a cada 10s
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const interval = setInterval(() => {
      setHeroIndex(prev => (prev + 1) % heroSlides.length)
    }, 10000)
    return () => clearInterval(interval)
  }, [])

  // Produtos em destaque - escolho os mais caros para dar um ar premium
  const destaqueProdutos = [...produtos]
    .sort((a, b) => b.preco - a.preco)
    .slice(0, 6)

  return (
    <div className="home-page">

      {/* HERO SLIDER */}
      <section className="home-hero" aria-label="Coleções em destaque">
        {heroSlides.map((slide, index) => (
          <div
            key={index}
            ref={index === 0 ? initialSlideRef : undefined}
            className={`home-hero-slide ${index === heroIndex ? "active" : ""} ${index === heroIndex && !hasMountedRef.current ? "initial" : ""}`}
            aria-hidden={index !== heroIndex}
            inert={index !== heroIndex}
          >
            {index === heroIndex && (
              <picture className="home-hero-picture">
                <source
                  media="(max-width: 768px)"
                  srcSet={`${optimizeHeroImage(slide.imagem, 640, 60)} 640w, ${optimizeHeroImage(slide.imagem, 900, 60)} 900w`}
                  sizes="100vw"
                />
                <source
                  media="(min-width: 769px)"
                  srcSet={`${optimizeHeroImage(slide.imagem, 960, 64)} 960w, ${optimizeHeroImage(slide.imagem, 1280, 64)} 1280w, ${optimizeHeroImage(slide.imagem, 1440, 64)} 1440w, ${optimizeHeroImage(slide.imagem, 1600, 64)} 1600w`}
                  sizes="87vw"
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
                <h1 className="home-titulo">{slide.titulo}</h1>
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