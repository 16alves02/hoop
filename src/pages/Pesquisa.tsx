import { Link, useParams, useSearchParams } from "react-router-dom"
import { produtos } from "../data/produtos"
import ProdutoCard from "../components/ProdutoCard"
import { searchProducts } from "../context/productFilters"
import { getPaginationItems } from "../context/pagination"
import "../styles/Produtos.css"
import "../styles/Pesquisa.css"

const ITENS_POR_PAGINA = 20
const SUGESTOES = ["Jordan", "Kobe", "Lakers", "Bulls", "Iverson", "Nike", "camisola"]

function Pesquisa() {
  // Puxo o termo da pesquisa diretamente da URL
  // Ex: /pesquisa/Jordan -> termo = "Jordan"
  const { termo } = useParams<{ termo: string }>()
  const [searchParams] = useSearchParams()

  // Pesquisa por tokens, sem acentos, sobre marca/tipo/categoria/etc.
  const resultados = searchProducts(produtos, termo ?? "")

  const totalPaginas = Math.ceil(resultados.length / ITENS_POR_PAGINA)
  const paginaBruta = Number(searchParams.get("pagina") ?? "1")
  const paginaAtual = Math.min(
    Number.isSafeInteger(paginaBruta) && paginaBruta > 0 ? paginaBruta : 1,
    Math.max(totalPaginas, 1),
  )
  const resultadosPaginados = resultados.slice(
    (paginaAtual - 1) * ITENS_POR_PAGINA,
    paginaAtual * ITENS_POR_PAGINA,
  )

  const paginaHref = (p: number) =>
    `/pesquisa/${encodeURIComponent(termo ?? "")}${p > 1 ? `?pagina=${p}` : ""}`

  return (
    <div className="pesquisa-page">
      <header className="pesquisa-cabecalho">
        <p className="pesquisa-eyebrow">Pesquisa HOOP</p>
        {/* Título com o termo pesquisado */}
        <h1 className="pesquisa-title">
          Resultados para:{" "}
          <span className="pesquisa-term">"{termo}"</span>
        </h1>

        {/* Contador de resultados */}
        <p className="pesquisa-count" aria-live="polite" aria-atomic="true">
          {resultados.length !== 1 ? "Encontrados" : "Encontrado"} {resultados.length}{" "}
          {resultados.length !== 1 ? "produtos" : "produto"}
          {totalPaginas > 1 ? ` - Página ${paginaAtual} de ${totalPaginas}` : ""}
        </p>

        {resultados.length > 0 && (
          <p className="pesquisa-explorar">
            <Link to="/produtos" className="pesquisa-ver-colecao">
              Explorar o catálogo completo <span className="produto-add-seta" aria-hidden="true">→</span>
            </Link>
          </p>
        )}
      </header>

      {/* Caso não haja resultados */}
      {resultados.length === 0 ? (
        <div className="pesquisa-empty">
          <p className="pesquisa-eyebrow">Sem resultados</p>
          <p className="pesquisa-empty-text">
            Nenhum produto encontrado
          </p>
          <p className="pesquisa-empty-ajuda">
            Verifica a ortografia ou usa termos mais gerais, como a marca, a equipa ou o tipo de produto.
          </p>
          <p className="pesquisa-suggestions">
            Experimenta uma destas pesquisas:
          </p>
          <div className="pesquisa-sugestoes-lista">
            {SUGESTOES.map(sugestao => (
              <Link key={sugestao} to={`/pesquisa/${encodeURIComponent(sugestao)}`} className="pesquisa-sugestao">
                {sugestao}
              </Link>
            ))}
          </div>
          <p>
            <Link to="/produtos" className="pesquisa-ver-colecao">
              Ver a coleção completa <span aria-hidden="true">→</span>
            </Link>
          </p>
        </div>
      ) : (
        <>
          <div className="pesquisa-grid card-grid">
            {resultadosPaginados.map((produto, indice) => (
              <ProdutoCard key={produto.id} produto={produto} prioridade={paginaAtual === 1 && indice < 4} />
            ))}
          </div>

          {totalPaginas > 1 && (
            <nav className="produtos-paginacao" aria-label="Paginação da pesquisa">
              {paginaAtual > 1 ? (
                <Link className="paginacao-btn" aria-label="Página anterior" to={paginaHref(paginaAtual - 1)}>←</Link>
              ) : (
                <span className="paginacao-btn desativado" aria-hidden="true">←</span>
              )}

              {getPaginationItems(totalPaginas, paginaAtual).map((item, index) => (
                item === "ellipsis" ? (
                  <span key={`ellipsis-${index}`} className="paginacao-ellipsis" aria-hidden="true">…</span>
                ) : (
                  <Link
                    key={item}
                    className={`paginacao-btn ${paginaAtual === item ? "ativo" : ""}`}
                    aria-label={`Página ${item}`}
                    aria-current={paginaAtual === item ? "page" : undefined}
                    to={paginaHref(item)}
                  >
                    {item}
                  </Link>
                )
              ))}

              {paginaAtual < totalPaginas ? (
                <Link className="paginacao-btn" aria-label="Página seguinte" to={paginaHref(paginaAtual + 1)}>→</Link>
              ) : (
                <span className="paginacao-btn desativado" aria-hidden="true">→</span>
              )}
            </nav>
          )}
        </>
      )}
    </div>
  )
}

export default Pesquisa;
