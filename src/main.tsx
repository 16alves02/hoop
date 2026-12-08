import { lazy, Suspense } from "react"
import { createRoot } from "react-dom/client"
import { BrowserRouter, Routes, Route } from "react-router-dom"
import "./styles/index.css"

// Páginas e Layout principal
import Layout from "./Layout"
import Home from "./pages/Home"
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

// Providers globais
import { CarrinhoProvider } from "./context/CarrinhoContext"
import { AuthProvider } from "./context/AuthContext"
import { FavoritosProvider } from "./context/FavoritosContext"
import { ToastProvider } from "./context/ToastContext"

createRoot(document.getElementById("root")!).render(
  <BrowserRouter>
    <ToastProvider>
      <AuthProvider>
        <CarrinhoProvider>
          <FavoritosProvider>
            <Suspense fallback={<div className="route-loading" role="status" aria-live="polite">A carregar página…</div>}>
              <Routes>
                <Route path="/" element={<Layout />}>
                  <Route index element={<Home />} />
                  <Route path="produtos" element={<Produtos />} />
                  <Route path="produto/:id" element={<ProdutoDetalhes />} />
                  <Route path="pesquisa/:termo" element={<Pesquisa />} />
                  <Route path="carrinho" element={<Carrinho />} />
                  <Route path="favoritos" element={<Favoritos />} />
                  <Route path="contacto" element={<Contacto />} />
                  <Route path="sobre" element={<Sobre />} />
                  <Route path="legal" element={<Legal />} />
                  <Route path="guia-de-compra" element={<GuiaDeCompra />} />
                  <Route path="guia-de-tamanhos" element={<GuiaDeTamanhos />} />
                  <Route path="faq" element={<FAQ />} />
                  <Route path="privacidade" element={<Privacidade />} />
                  <Route path="termos" element={<Termos />} />
                  <Route path="perfil" element={<Perfil />} />
                  <Route path="login" element={<Login />} />
                  <Route path="signup" element={<Signup />} />
                  <Route path="checkout">
                    <Route index element={<CheckoutLogin />} />
                    <Route path="login" element={<CheckoutLogin />} />
                    <Route path="entrega" element={<CheckoutEntrega />} />
                    <Route path="pagamento" element={<CheckoutPagamento />} />
                    <Route path="sucesso" element={<CheckoutSucesso />} />
                  </Route>
                  <Route path="*" element={<NotFound />} />
                </Route>
              </Routes>
            </Suspense>
          </FavoritosProvider>
        </CarrinhoProvider>
      </AuthProvider>
    </ToastProvider>
  </BrowserRouter>,
)
