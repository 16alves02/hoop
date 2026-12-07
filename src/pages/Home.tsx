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

  // Guarda as imagens já carregadas ou fallback
  const [loadedImages, setLoadedImages] = useState<Record<number, string>>({})

  // Slider automático - troca de slide a cada 10s
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const interval = setInterval(() => {
      setHeroIndex(prev => (prev + 1) % heroSlides.length)
    }, 10000)
    return () => clearInterval(interval)
  }, [])

  // Carrega apenas a imagem do slide ativo; os restantes slides são pedidos sob procura.
  useEffect(() => {
    const fallback = "/img/Logo-HOOP.png"
    const img = new Image()
    const activeSlide = heroSlides[heroIndex]
    const isMobile = window.matchMedia("(max-width: 768px)").matches
    const optimizedSrc = optimizeHeroImage(activeSlide.imagem, isMobile ? 900 : 1600, isMobile ? 68 : 72)
    img.onload = () => setLoadedImages(previous => ({ ...previous, [heroIndex]: optimizedSrc }))
    img.onerror = () => setLoadedImages(previous => ({ ...previous, [heroIndex]: activeSlide.imagem || fallback }))
    img.src = optimizedSrc
  }, [heroIndex])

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
            className={`home-hero-slide ${index === heroIndex ? "active" : ""}`}
            aria-hidden={index !== heroIndex}
            inert={index !== heroIndex}
            style={{ backgroundImage: loadedImages[index] ? `url(${loadedImages[index]})` : "none" }}
          >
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
                  sizes="(max-width: 768px) 90vw, (max-width: 1200px) 45vw, 30vw"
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