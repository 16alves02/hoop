import { useState } from "react"
import OptimizedImage from "./OptimizedImage"

interface ImageLoaderProps {
  src: string
  alt: string
  className?: string
  style?: React.CSSProperties
  width?: number
  height?: number
}

// Componente simples para gerir o carregamento de imagens
// A ideia aqui é evitar aquele flash chato quando a imagem ainda não carregou
// Enquanto isso acontece, mostro um spinner e só depois deixo a imagem aparecer
function ImageLoader({ src, alt, className = "", style, width = 600, height = 600 }: ImageLoaderProps) {
  // Estado para saber se a imagem já carregou ou não
  // Quando o onLoad dispara, passo isto para true e escondo o spinner
  const [loadState, setLoadState] = useState({ src, loaded: false })
  const loaded = loadState.src === src && loadState.loaded
  const markLoaded = () => setLoadState({ src, loaded: true })

  return (
    // Wrapper para controlar o posicionamento e meter um fundo escuro enquanto a imagem não aparece
    <div
      className={`image-loader-wrapper ${className}`}
      style={{ position: "relative", background: "#1a1a1a" }}
    >
      {/* Se a imagem ainda não carregou, mostro o spinner
          Isto evita que o utilizador veja um buraco vazio no layout */}
      {!loaded && (
        <div className="image-loader-spinner">
          <div className="spinner"></div>
        </div>
      )}

      {/* A imagem em si
          - loading="lazy" para poupar performance
          - classes mudam conforme o estado para permitir animações tipo fade-in */}
      <OptimizedImage
        src={src}
        alt={alt}
        width={width}
        height={height}
        decoding="async"
        className={`${className} ${loaded ? "loaded" : "loading"}`}
        style={style}
        onLoad={markLoaded}
        onError={markLoaded}
        loading="lazy"
        sizes="(max-width: 480px) 46vw, (max-width: 768px) 45vw, (max-width: 1200px) 30vw, 22vw"
      />
    </div>
  )
}

export default ImageLoader;