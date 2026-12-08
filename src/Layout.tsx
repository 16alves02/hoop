import { Link, Outlet, useLocation, useNavigate, useNavigationType } from "react-router-dom"
import { Suspense, useContext, useEffect, useRef, useState } from "react"
import { FaMagnifyingGlass, FaRegHeart, FaRegUser, FaBagShopping } from "react-icons/fa6"
import OptimizedImage from "./components/OptimizedImage"
import { AuthContext } from "./context/AuthContextValue"
import { ToastContext } from "./context/ToastContext"
import { CarrinhoContext } from "./context/CarrinhoContext"
import { FavoritosContext } from "./context/FavoritosContext"
import "./styles/Layout.css"

const TITULOS_ROTAS: Record<string, string> = {
  "/": "HOOP Store | Basquetebol, Camisolas NBA e Sapatilhas",
  "/produtos": "Coleção Completa | HOOP Store",
  "/carrinho": "Carrinho | HOOP Store",
  "/favoritos": "Favoritos | HOOP Store",
  "/contacto": "Contacto | HOOP Store",
  "/sobre": "Sobre | HOOP Store",
  "/legal": "Informação Legal | HOOP Store",
  "/guia-de-compra": "Guia de Compra | HOOP Store",
  "/guia-de-tamanhos": "Guia de Tamanhos | HOOP Store",
  "/faq": "Ajuda / FAQ | HOOP Store",
  "/privacidade": "Política de Privacidade | HOOP Store",
  "/termos": "Termos e Condições | HOOP Store",
  "/perfil": "A Minha Conta | HOOP Store",
  "/login": "Iniciar Sessão | HOOP Store",
  "/signup": "Criar Conta | HOOP Store",
  "/checkout/login": "Checkout — Sessão | HOOP Store",
  "/checkout/entrega": "Checkout — Entrega | HOOP Store",
  "/checkout/pagamento": "Checkout — Pagamento | HOOP Store",
  "/checkout/sucesso": "Simulação Concluída | HOOP Store",
}

function Layout() {
  const navigate = useNavigate()
  const location = useLocation()
  const navigationType = useNavigationType()
  const mainRef = useRef<HTMLElement>(null)
  const primeiraNavegacaoRef = useRef(true)

  // Título por rota, scroll para o topo e foco no conteúdo em navegações
  // novas (PUSH/REPLACE). Em Back/Forward (POP) mantém a posição do browser.
  useEffect(() => {
    const { pathname } = location
    if (pathname.startsWith("/pesquisa/")) {
      const termo = decodeURIComponent(pathname.slice("/pesquisa/".length))
      document.title = `Pesquisa: ${termo} | HOOP Store`
    } else if (!pathname.startsWith("/produto/")) {
      document.title = TITULOS_ROTAS[pathname] ?? "Página não encontrada | HOOP Store"
    }

    if (primeiraNavegacaoRef.current) {
      primeiraNavegacaoRef.current = false
      return
    }
    if (navigationType === "POP" || location.hash) return

    window.scrollTo({ top: 0, behavior: "auto" })
    mainRef.current?.focus({ preventScroll: true })
  }, [location, navigationType])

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
    } else {
      addToast("Escreve um termo para pesquisar.", "info")
      termoInput.focus()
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
              <OptimizedImage src="/img/Logo-HOOP2.png" alt="" width={180} height={52} widths={[96, 160, 240]} quality={68} sizes="(max-width: 768px) 52px, 180px" loading="eager" />
            </Link>

            {/* Barra de pesquisa (versão desktop) */}
            <form className="header-search-desktop" role="search" onSubmit={handleSearch}>
              <label className="sr-only" htmlFor="pesquisa-desktop">Pesquisar produtos</label>
              <input
                id="pesquisa-desktop"
                type="search"
                name="termo"
                placeholder="Pesquisar jogador, equipa, produto..."
              />
              <button type="submit" aria-label="Pesquisar">
                <FaMagnifyingGlass aria-hidden="true" />
              </button>
            </form>

            {/* Ícones do lado direito */}
            <div className="header-icons">

              {/* Pesquisa mobile (aparece só em ecrãs pequenos) */}
              <form className="header-search-mobile" role="search" onSubmit={handleSearch}>
                <label className="sr-only" htmlFor="pesquisa-mobile">Pesquisar produtos</label>
                <input
                  id="pesquisa-mobile"
                  type="search"
                  name="termo"
                  placeholder="Pesquisar..."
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
      <main id="main-content" ref={mainRef} className="main-content" tabIndex={-1}>
        {/* Outlet = onde as páginas são renderizadas; o Suspense aqui dentro
            mantém header/footer visíveis durante o carregamento da rota */}
        <Suspense fallback={<div className="route-loading" role="status" aria-live="polite">A carregar página…</div>}>
          <Outlet />
        </Suspense>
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

            {/* Redes sociais: não apresentar destinos genéricos como perfis oficiais. */}
            <section className="footer-social" aria-labelledby="footer-social-title">
              <h2 id="footer-social-title">Redes sociais</h2>
              <p>Os canais oficiais da HOOP serão anunciados em breve.</p>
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
            • Todos os direitos reservados
          </div>
        </div>
      </footer>
    </div>
  )
}

export default Layout;