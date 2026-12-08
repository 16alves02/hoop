import { Link, Outlet, useNavigate } from "react-router-dom"
import { useContext, useEffect, useRef, useState } from "react"
import { FaMagnifyingGlass, FaRegHeart, FaRegUser, FaBagShopping, FaInstagram, FaFacebookF, FaXTwitter } from "react-icons/fa6"
import OptimizedImage from "./components/OptimizedImage"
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

  // Estado do menu mobile e do breakpoint para remover links inativos da navegação.
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const mobileMenuToggleRef = useRef<HTMLButtonElement>(null)
  const [isMobileViewport, setIsMobileViewport] = useState(() =>
    typeof window !== "undefined" && window.matchMedia("(max-width: 768px)").matches
  )

  useEffect(() => {
    if (!mobileMenuOpen) return

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return
      setMobileMenuOpen(false)
      mobileMenuToggleRef.current?.focus()
    }

    document.addEventListener("keydown", handleEscape)
    return () => document.removeEventListener("keydown", handleEscape)
  }, [mobileMenuOpen])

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
              <OptimizedImage src="/img/Logo-HOOP2.png" alt="HOOP Store" width={180} height={52} widths={[96, 160, 240]} quality={68} sizes="(max-width: 768px) 52px, 180px" loading="eager" />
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
                <FaMagnifyingGlass aria-hidden="true" />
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
                  <FaMagnifyingGlass aria-hidden="true" />
                </button>
              </form>

              {/* Favoritos */}
              <Link to="/favoritos" className="header-icon" aria-label={`Favoritos${quantidadeFavoritos > 0 ? `, ${quantidadeFavoritos} produtos` : ""}`}>
                <FaRegHeart aria-hidden="true" />
                {quantidadeFavoritos > 0 && (
                  <span className="header-badge">{quantidadeFavoritos}</span>
                )}
              </Link>

              {/* Perfil - mostra nome se estiver autenticado */}
              {auth?.isAuthenticated && auth.user ? (
                <div className="header-user">
                  <Link to="/perfil" className="header-icon" aria-label="O meu perfil">
                    <FaRegUser aria-hidden="true" />
                  </Link>
                  <span className="header-user-name">
                    Olá, {auth.user.nome.split(" ")[0]}
                  </span>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={handlePerfilClick}
                  className="header-icon"
                  aria-label="Iniciar sessão"
                >
                  <FaRegUser aria-hidden="true" />
                </button>
              )}

              {/* Carrinho */}
              <Link to="/carrinho" className="header-icon" aria-label={`Carrinho${carrinhoQtd > 0 ? `, ${carrinhoQtd} artigos` : ""}`}>
                <FaBagShopping aria-hidden="true" />
                {carrinhoQtd > 0 && (
                  <span className="header-badge">{carrinhoQtd}</span>
                )}
              </Link>

              {/* Botão hamburger (abre menu mobile) */}
              <button
                type="button"
                ref={mobileMenuToggleRef}
                className="header-mobile-toggle"
                onClick={toggleMobileMenu}
                aria-label={mobileMenuOpen ? "Fechar menu" : "Abrir menu"}
                aria-expanded={mobileMenuOpen}
                aria-controls="primary-navigation"
              >
                <span aria-hidden="true">{mobileMenuOpen ? "×" : "☰"}</span>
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
              <li className="header-mobile-account">
                <Link to={auth?.isAuthenticated ? "/perfil" : "/login"} onClick={() => setMobileMenuOpen(false)}>
                  {auth?.isAuthenticated ? "A minha conta" : "Iniciar sessão"}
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
                  <FaInstagram aria-hidden="true" />
                </a>
                <a href="https://facebook.com" aria-label="Facebook da HOOP" target="_blank" rel="noopener noreferrer">
                  <FaFacebookF aria-hidden="true" />
                </a>
                <a href="https://x.com" aria-label="X da HOOP" target="_blank" rel="noopener noreferrer">
                  <FaXTwitter aria-hidden="true" />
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