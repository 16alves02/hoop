import { lazy, Suspense } from "react"
import { createRoot } from "react-dom/client"
import { BrowserRouter, Routes, Route } from "react-router-dom"
import "./styles/index.css"

// Páginas e Layout principal
import Layout from "./Layout"
const Home = lazy(() => import("./pages/Home"))
const Produtos = lazy(() => import("./pages/Produtos"))
const ProdutoDetalhes = lazy(() => import("./pages/ProdutoDetalhes"))
const Pesquisa = lazy(() => import("./pages/Pesquisa"))
const Carrinho = lazy(() => import("./pages/Carrinho"))
const Contacto = lazy(() => import("./pages/Contacto"))
const Sobre = lazy(() => import("./pages/Sobre"))
const FAQ = lazy(() => import("./pages/FAQ"))
const Privacidade = lazy(() => import("./pages/Privacidade"))
const Termos = lazy(() => import("./pages/Termos"))
const CheckoutLogin = lazy(() => import("./pages/CheckoutLogin"))
const CheckoutEntrega = lazy(() => import("./pages/CheckoutEntrega"))
const CheckoutPagamento = lazy(() => import("./pages/CheckoutPagamento"))
const CheckoutSucesso = lazy(() => import("./pages/CheckoutSucesso"))
const Signup = lazy(() => import("./pages/Signup"))
const Login = lazy(() => import("./pages/Login"))
const Favoritos = lazy(() => import("./pages/Favoritos"))
const Perfil = lazy(() => import("./pages/Perfil"))
const Legal = lazy(() => import("./pages/Legal"))
const GuiaDeCompra = lazy(() => import("./pages/GuiaDeCompra"))
const GuiaDeTamanhos = lazy(() => import("./pages/GuiaDeTamanhos"))
const NotFound = lazy(() => import("./pages/NotFound"))

// Providers globais (estado global da app)
import { CarrinhoProvider } from "./context/CarrinhoContext"
import { AuthProvider } from "./context/AuthContext"
import { FavoritosProvider } from "./context/FavoritosContext"
import { ToastProvider } from "./context/ToastContext"

// Render principal da aplicação
createRoot(document.getElementById("root")!).render(
  // BrowserRouter controla toda a navegação da app
  <BrowserRouter>

    {/* Provider de autenticação (user logado, dados do perfil, etc.) */}
    <AuthProvider>

      {/* Provider do carrinho (produtos, quantidades, total, etc.) */}
      <CarrinhoProvider>

        {/* Provider dos toasts (notificações rápidas) */}
        <ToastProvider>

          {/* Provider dos favoritos (lista de produtos guardados) */}
          <FavoritosProvider>

            {/* Sistema de rotas da aplicação */}
            <Suspense fallback={<div className="route-loading" role="status" aria-live="polite">A carregar página…</div>}>
            <Routes>

              {/* Layout principal - header, footer e Outlet */}
              <Route path="/" element={<Layout />}>

                {/* Página inicial */}
                <Route index element={<Home />} />

                {/* Listagem de produtos */}
                <Route path="produtos" element={<Produtos />} />

                {/* Página de detalhes de um produto */}
                <Route path="produto/:id" element={<ProdutoDetalhes />} />

                {/* Resultados de pesquisa */}
                <Route path="pesquisa/:termo" element={<Pesquisa />} />

                {/* Carrinho */}
                <Route path="carrinho" element={<Carrinho />} />

                {/* Favoritos */}
                <Route path="favoritos" element={<Favoritos />} />

                {/* Páginas institucionais */}
                <Route path="contacto" element={<Contacto />} />
                <Route path="sobre" element={<Sobre />} />
                <Route path="legal" element={<Legal />} />
                <Route path="guia-de-compra" element={<GuiaDeCompra />} />
                <Route path="guia-de-tamanhos" element={<GuiaDeTamanhos />} />
                <Route path="faq" element={<FAQ />} />
                <Route path="privacidade" element={<Privacidade />} />
                <Route path="termos" element={<Termos />} />

                {/* Perfil e autenticação */}
                <Route path="perfil" element={<Perfil />} />
                <Route path="login" element={<Login />} />
                <Route path="signup" element={<Signup />} />

                {/* Fluxo de checkout */}
                <Route path="checkout">
                  {/* Página inicial do checkout (login obrigatório) */}
                  <Route index element={<CheckoutLogin />} />

                  {/* Login dentro do checkout */}
                  <Route path="login" element={<CheckoutLogin />} />

                  {/* Morada de entrega */}
                  <Route path="entrega" element={<CheckoutEntrega />} />

                  {/* Pagamento */}
                  <Route path="pagamento" element={<CheckoutPagamento />} />

                  {/* Sucesso da compra */}
                  <Route path="sucesso" element={<CheckoutSucesso />} />
                </Route>

                {/* Catch-all: keep the custom 404 inside the shared storefront layout. */}
                <Route path="*" element={<NotFound />} />
              </Route>
            </Routes>
            </Suspense>

          </FavoritosProvider>
        </ToastProvider>
      </CarrinhoProvider>
    </AuthProvider>
  </BrowserRouter>
)
