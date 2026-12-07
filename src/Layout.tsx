import { Link, Outlet, useNavigate } from "react-router-dom"
import { useContext, useEffect, useState } from "react"
import { AuthContext } from "./context/AuthContextValue"
import { ToastContext } from "./context/ToastContext"
import { CarrinhoContext } from "./context/CarrinhoContext"
import { FavoritosContext } from "./context/FavoritosContext"
import "./styles/Layout.css"

function Layout() {
  const navigate = useNavigate()

  // Quantidade de itens no carrinho
  const { carrinhoQtd } = useContext(CarrinhoContext)

  // Quantidade de favoritos guardados
  const { quantidadeFavoritos } = useContext(FavoritosContext)

  // Estado de autenticação (user logado ou não)
  const auth = useContext(AuthContext)

  // Toasts para feedback rápido
  const { addToast } = useContext(ToastContext)

  // Estado do menu mobile (aberto/fechado) e do breakpoint para ocultar links inativos.
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [isMobileViewport, setIsMobileViewport] = useState(() =>
    typeof window !== "undefined" && window.matchMedia("(max-width: 768px)").matches
  )

  useEffect(() => {
    const mediaQuery = window.matchMedia("(max-width: 768px)")
    const updateViewport = () => setIsMobileViewport(mediaQuery.matches)

    updateViewport()
    mediaQuery.addEventListener("change", updateViewport)
    return () => mediaQuery.removeEventListener("change", updateViewport)
  }, [])

  /* ==============
     Função de pesquisa
     Lê o termo, redireciona para /pesquisa/termo
  ============== */
  const handleSearch = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    const termoInput = e.currentTarget.elements.namedItem("termo") as HTMLInputElement
    const termo = termoInput.value.trim()

    if (termo !== "") {
      navigate(`/pesquisa/${encodeURIComponent(termo)}`)
      termoInput.value = "" // Limpa o campo depois da pesquisa
    }
  }

  // Abre/fecha o menu mobile
  const toggleMobileMenu = () => {
    setMobileMenuOpen(prev => !prev)
  }

  // Quando o utilizador clica no ícone de perfil
  const handlePerfilClick = () => {
    if (auth?.isAuthenticated && auth.user) {
      navigate("/perfil")
    } else {
      addToast("Inicia sessão para aceder à tua conta", "info")
      navigate("/login")
    }
  }

  return (
    <div className="layout">
      <a className="skip-link" href="#main-content">Saltar para o conteúdo principal</a>

      {/*  HEADER  */}
      <header className="header">
        <div className="header-top">
          <div className="header-container">

            {/* Logo principal */}
            <Link to="/" className="header-logo" aria-label="HOOP Store — página inicial">
              <img src="/img/Logo-HOOP2.png" alt="HOOP Store" width="180" height="52" fetchPriority="high" />
            </Link>

            {/* Barra de pesquisa (versão desktop) */}
            <form className="header-search-desktop" onSubmit={handleSearch}>
              <input
                type="text"
                name="termo"
                placeholder="Pesquisar jogador, equipa, produto..."
                aria-label="Pesquisar produtos"
              />
              <button type="submit" aria-label="Pesquisar">
                <i className="fas fa-search" aria-hidden="true"></i>
              </button>
            </form>

            {/* Ícones do lado direito */}
            <div className="header-icons">

              {/* Pesquisa mobile (aparece só em ecrãs pequenos) */}
              <form className="header-search-mobile" onSubmit={handleSearch}>
                <input
                  type="text"
                  name="termo"
                  placeholder="Pesquisar..."
                  aria-label="Pesquisar produtos"
                />
                <button type="submit" aria-label="Pesquisar">
                  <i className="fas fa-search" aria-hidden="true"></i>
                </button>
              </form>

              {/* Favoritos */}
              <Link to="/favoritos" className="header-icon" aria-label={`Favoritos${quantidadeFavoritos > 0 ? `, ${quantidadeFavoritos} produtos` : ""}`}>
                <i className="far fa-heart" aria-hidden="true"></i>
                {quantidadeFavoritos > 0 && (
                  <span className="header-badge">{quantidadeFavoritos}</span>
                )}
              </Link>

              {/* Perfil - mostra nome se estiver autenticado */}
              {auth?.isAuthenticated && auth.user ? (
                <div className="header-user">
                  <Link to="/perfil" className="header-icon" aria-label="O meu perfil">
                    <i className="far fa-user" aria-hidden="true"></i>
                  </Link>
                  <span className="header-user-name">
                    Olá, {auth.user.nome.split(" ")[0]}
                  </span>
                </div>
              ) : (
                <button
                  onClick={handlePerfilClick}
                  className="header-icon"
                  aria-label="Iniciar sessão"
                >
                  <i className="far fa-user" aria-hidden="true"></i>
                </button>
              )}

              {/* Carrinho */}
              <Link to="/carrinho" className="header-icon" aria-label={`Carrinho${carrinhoQtd > 0 ? `, ${carrinhoQtd} artigos` : ""}`}>
                <i className="fas fa-shopping-bag" aria-hidden="true"></i>
                {carrinhoQtd > 0 && (
                  <span className="header-badge">{carrinhoQtd}</span>
                )}
              </Link>

              {/* Botão hamburger (abre menu mobile) */}
              <button
                className="header-mobile-toggle"
                onClick={toggleMobileMenu}
                aria-label={mobileMenuOpen ? "Fechar menu" : "Abrir menu"}
                aria-expanded={mobileMenuOpen}
                aria-controls="primary-navigation"
              >
                <i aria-hidden="true" className={mobileMenuOpen ? "fas fa-times" : "fas fa-bars"}></i>
              </button>
            </div>
          </div>
        </div>

        {/*  MENU DE CATEGORIAS  */}
        <nav id="primary-navigation" aria-label="Navegação principal" className={`header-categories ${mobileMenuOpen ? "open" : ""}`} inert={isMobileViewport && !mobileMenuOpen} aria-hidden={isMobileViewport && !mobileMenuOpen ? true : undefined}>
          <div className="header-container">
            <ul className="categories-list">
              <li>
                <Link to="/produtos" onClick={() => setMobileMenuOpen(false)}>
                  Coleção Completa
                </Link>
              </li>
              <li>
                <Link to="/sobre" onClick={() => setMobileMenuOpen(false)}>
                  Sobre
                </Link>
              </li>
              <li>
                <Link to="/contacto" onClick={() => setMobileMenuOpen(false)}>
                  Contacto
                </Link>
              </li>
            </ul>
          </div>
        </nav>
      </header>

      {/* CONTEÚDO PRINCIPAL */}
      <main id="main-content" className="main-content" tabIndex={-1}>
        {/* Outlet = onde as páginas são renderizadas */}
        <Outlet />
      </main>

      {/* FOOTER */}
      <footer className="footer">
        <div className="footer-container">

          <div className="footer-main">

            {/* Secção de navegação */}
            <nav className="footer-links-group" aria-label="Navegação do rodapé">
              <h2>Navegação</h2>
              <ul>
                <li><Link to="/">Início</Link></li>
                <li><Link to="/produtos">Produtos</Link></li>
                <li><Link to="/sobre">Sobre</Link></li>
                <li><Link to="/contacto">Contacto</Link></li>
              </ul>
            </nav>

            {/* Secção institucional */}
            <nav className="footer-links-group" aria-label="Informação institucional">
              <h2>Institucional</h2>
              <ul>
                <li><Link to="/faq">Ajuda / FAQ</Link></li>
                <li><Link to="/guia-de-compra">Guia de Compra</Link></li>
                <li><Link to="/guia-de-tamanhos">Guia de Tamanhos</Link></li>
                <li><Link to="/sobre">Sobre a Empresa</Link></li>
              </ul>
            </nav>

            {/* Secção legal */}
            <nav className="footer-links-group" aria-label="Informação legal">
              <h2>Legal</h2>
              <ul>
                <li><Link to="/termos">Termos e Condições</Link></li>
                <li><Link to="/privacidade">Política de Privacidade</Link></li>
                <li><Link to="/legal">Informação Legal</Link></li>
              </ul>
            </nav>

            {/* Redes sociais */}
            <section className="footer-social" aria-labelledby="footer-social-title">
              <h2 id="footer-social-title">Siga-nos</h2>
              <div className="footer-socials">
                <a href="https://instagram.com" aria-label="Instagram da HOOP" target="_blank" rel="noopener noreferrer">
                  <i className="fab fa-instagram" aria-hidden="true"></i>
                </a>
                <a href="https://facebook.com" aria-label="Facebook da HOOP" target="_blank" rel="noopener noreferrer">
                  <i className="fab fa-facebook-f" aria-hidden="true"></i>
                </a>
                <a href="https://x.com" aria-label="X da HOOP" target="_blank" rel="noopener noreferrer">
                  <i className="fab fa-x-twitter" aria-hidden="true"></i>
                </a>
              </div>
            </section>
          </div>

          {/* Rodapé final */}
          <div className="footer-bottom">
            © {new Date().getFullYear()} HOOP • Desenvolvido por{" "}
            <a
              href="https://github.com/16alves02"
              target="_blank"
              rel="noopener noreferrer"
            >
              Leonardo Alves
            </a>{" "}
            • All Rights Reserved
          </div>
        </div>
      </footer>
    </div>
  )
}

export default Layout;