import { useContext } from "react"
import { Link } from "react-router-dom"
import { FavoritosContext } from "../context/FavoritosContext"
import ProdutoCard from "../components/ProdutoCard"
import "../styles/Produtos.css"
import "../styles/Carrinho.css"

function Favoritos() {
  // Puxo a lista de favoritos e a quantidade total
  const { favoritos, quantidadeFavoritos } = useContext(FavoritosContext)

  // Se não houver favoritos, mostro uma página de estado vazio
  if (quantidadeFavoritos === 0) {
    return (
      <div className="carrinho-page carrinho-page-vazio favoritos-vazio-page">
        <div className="carrinho-vazio favoritos-vazio">
          <svg className="favoritos-vazio-coracao" viewBox="0 0 120 110" aria-hidden="true" focusable="false">
            <path d="M60 100 C20 72 8 50 8 34 C8 16 22 6 36 6 C47 6 56 12 60 20 C64 12 73 6 84 6 C98 6 112 16 112 34 C112 50 100 72 60 100 Z" fill="none" stroke="currentColor" strokeWidth="3" strokeLinejoin="round" />
            <circle cx="60" cy="48" r="14" fill="none" stroke="currentColor" strokeWidth="2" opacity="0.5" />
          </svg>
          <p className="carrinho-eyebrow">HOOP - Favoritos</p>
          <h1 className="carrinho-titulo favoritos-titulo">Os teus Favoritos</h1>
          <h2>A tua lista de favoritos está vazia</h2>
          <p>Explora os produtos e adiciona os teus favoritos com o botão de coração.</p>

          {/* Link para voltar aos produtos */}
          <Link to="/produtos" className="carrinho-vazio-btn">
            Ver Produtos
            <span className="carrinho-cta-seta" aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
    )
  }

  // Se houver favoritos, mostro-os numa grelha igual à página de produtos
  return (
    <div className="produtos-page favoritos-page">
      <header className="favoritos-cabecalho">
        <p className="carrinho-eyebrow">HOOP - A tua seleção</p>
        <h1 className="produtos-titulo favoritos-titulo">
          Os teus Favoritos ({quantidadeFavoritos})
        </h1>
      </header>

      <div className="produtos-grid card-grid favoritos-grid">
        {favoritos.map(produto => (
          <ProdutoCard key={produto.id} produto={produto} />
        ))}
      </div>
    </div>
  )
}

export default Favoritos;