import { useEffect, useMemo, useRef, useState } from "react"
import { Link, useSearchParams } from "react-router-dom"
import { produtos } from "../data/produtos"
import ProdutoCard from "../components/ProdutoCard"
import "../styles/Produtos.css"
import { getPaginationItems } from "../context/pagination"
import {
  GENEROS_DISPONIVEIS,
  INTERVALOS_PRECO,
  contarFaceta,
  corParaCss,
  derivarTamanhos,
  filtrarProdutos,
  filtrosParaParams,
  getAvailableProductTypes,
  interpretarFiltros,
  ordenarProdutos,
  temFiltrosAtivos,
  type FiltrosProdutos,
  type ListasFiltros,
} from "../context/productFilters"

const ITENS_POR_PAGINA = 20

const nomesTipos: Record<string, string> = {
  camisola: "Camisolas",
  sapatilhas: "Sapatilhas",
  equipamento: "Equipamento",
  lifestyle: "Lifestyle",
  acessorio: "Acessórios",
}

const tiposDisponiveis = getAvailableProductTypes(produtos)
const tamanhosDerivados = derivarTamanhos(produtos)
const marcasUnicas = ["todos", ...Array.from(new Set(produtos.map(p => p.marca).filter((m): m is string => !!m)))]
const equipasUnicas = ["todos", ...Array.from(new Set(produtos.map(p => p.equipa).filter((e): e is string => !!e)))]
const jogadoresUnicos = ["todos", ...Array.from(new Set(produtos.map(p => p.jogador).filter((j): j is string => !!j)))]
const todasCores = Array.from(new Set(produtos.flatMap(p => p.cores?.map(c => c.toLowerCase()) ?? []))).sort()

const listasFiltros: ListasFiltros = {
  tipos: tiposDisponiveis,
  marcas: marcasUnicas,
  equipas: equipasUnicas,
  jogadores: jogadoresUnicos,
  tamanhos: tamanhosDerivados.todos,
  cores: todasCores,
}

const GRUPOS_TAMANHO: Array<{ rotulo: string; valores: string[] }> = [
  { rotulo: "Roupa", valores: tamanhosDerivados.roupa },
  { rotulo: "Calçado", valores: tamanhosDerivados.calcado },
  { rotulo: "Criança", valores: tamanhosDerivados.crianca },
].filter(grupo => grupo.valores.length > 0)

function Produtos() {
  // searchParams controla todos os filtros via URL
  const [searchParams, setSearchParams] = useSearchParams()
  const paramsString = searchParams.toString()

  /* FILTROS CANÓNICOS (source of truth interpretada) */

  const filtros = useMemo(
    () => interpretarFiltros(new URLSearchParams(paramsString), listasFiltros),
    [paramsString],
  )

  /* FILTRAGEM + PAGINAÇÃO */

  const produtosFiltrados = useMemo(
    () => ordenarProdutos(filtrarProdutos(produtos, filtros), filtros.ordenar),
    [filtros],
  )

  const totalPaginas = Math.ceil(produtosFiltrados.length / ITENS_POR_PAGINA)
  const paginaAtual = Math.min(filtros.pagina, Math.max(totalPaginas, 1))

  const produtosPaginados = produtosFiltrados.slice(
    (paginaAtual - 1) * ITENS_POR_PAGINA,
    paginaAtual * ITENS_POR_PAGINA,
  )

  /* CANONICALIZAÇÃO DA URL */

  useEffect(() => {
    const canonicos = filtrosParaParams({ ...filtros, pagina: paginaAtual })
    if (canonicos.toString() !== paramsString) {
      setSearchParams(canonicos, { replace: true })
    }
  }, [filtros, paginaAtual, paramsString, setSearchParams])

  /* CONTAGENS CONTEXTUAIS */

  const contagens = useMemo(() => ({
    tipos: contarFaceta(produtos, filtros, "tipo", tiposDisponiveis.filter(t => t !== "todos")),
    marcas: contarFaceta(produtos, filtros, "marca", marcasUnicas.filter(m => m !== "todos")),
    equipas: contarFaceta(produtos, filtros, "equipa", equipasUnicas.filter(e => e !== "todos")),
    jogadores: contarFaceta(produtos, filtros, "jogador", jogadoresUnicos.filter(j => j !== "todos")),
  }), [filtros])

  /* UI STATE */

  const [mobileFiltrosOpen, setMobileFiltrosOpen] = useState(false)
  const toggleFiltrosRef = useRef<HTMLButtonElement>(null)
  const resultadosRef = useRef<HTMLHeadingElement>(null)

  const [seccoesAbertas, setSeccoesAbertas] = useState<Set<string>>(
    new Set(["tipo", "genero", "tamanho", "preco", "marca", "jogador", "equipa", "cor", "ofertas"])
  )

  const toggleSeccao = (seccao: string) => {
    setSeccoesAbertas(prev => {
      const novo = new Set(prev)
      if (novo.has(seccao)) {
        novo.delete(seccao)
      } else {
        novo.add(seccao)
      }
      return novo
    })
  }

  // Escape fecha o painel de filtros mobile e devolve o foco ao botão.
  useEffect(() => {
    if (!mobileFiltrosOpen) return
    const aoTeclar = (evento: KeyboardEvent) => {
      if (evento.key === "Escape") {
        setMobileFiltrosOpen(false)
        toggleFiltrosRef.current?.focus()
      }
    }
    document.addEventListener("keydown", aoTeclar)
    return () => document.removeEventListener("keydown", aoTeclar)
  }, [mobileFiltrosOpen])

  /* HELPERS DE URL */

  const aplicarFiltros = (novos: FiltrosProdutos) => {
    setSearchParams(filtrosParaParams({ ...novos, pagina: 1 }))
  }

  const atualizarFiltro = (chave: "tipo" | "marca" | "equipa" | "jogador" | "preco" | "ordenar", valor: string | null) => {
    aplicarFiltros({ ...filtros, [chave]: valor ?? (chave === "preco" ? null : "todos") })
  }

  const toggleMultiFiltro = (chave: "generos" | "tamanhos" | "cores", valor: string) => {
    const atual = filtros[chave]
    const novo = atual.includes(valor) ? atual.filter(v => v !== valor) : [...atual, valor]
    aplicarFiltros({ ...filtros, [chave]: novo })
  }

  const resetFiltros = () => {
    setSearchParams({})
  }

  const paginaHref = (p: number) => {
    const params = filtrosParaParams({ ...filtros, pagina: p })
    const query = params.toString()
    return query ? `/produtos?${query}` : "/produtos"
  }

  const aoMudarPagina = () => {
    const reduzido = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    window.scrollTo({ top: 0, behavior: reduzido ? "auto" : "smooth" })
    window.setTimeout(() => resultadosRef.current?.focus({ preventScroll: true }), reduzido ? 0 : 350)
  }

  const seccaoToggle = (seccao: string, rotulo: string) => (
    <h3>
      <button
        type="button"
        className="filtro-toggle"
        aria-expanded={seccoesAbertas.has(seccao)}
        aria-controls={`filtro-painel-${seccao}`}
        onClick={() => toggleSeccao(seccao)}
      >
        {rotulo} <span className="filtro-icon" aria-hidden="true">{seccoesAbertas.has(seccao) ? "-" : "+"}</span>
      </button>
    </h3>
  )

  /* CHIPS DE FILTROS ATIVOS (apenas apresentação; reutiliza os helpers de URL) */

  type ChipFiltro = { chave: string; rotulo: string; remover: () => void }

  const chipsAtivos: ChipFiltro[] = []
  if (filtros.tipo !== "todos") {
    chipsAtivos.push({
      chave: "tipo",
      rotulo: nomesTipos[filtros.tipo] ?? filtros.tipo,
      remover: () => atualizarFiltro("tipo", "todos"),
    })
  }
  filtros.generos.forEach(g => {
    chipsAtivos.push({
      chave: `genero-${g}`,
      rotulo: g.charAt(0).toUpperCase() + g.slice(1),
      remover: () => toggleMultiFiltro("generos", g),
    })
  })
  filtros.tamanhos.forEach(t => {
    chipsAtivos.push({
      chave: `tamanho-${t}`,
      rotulo: `Tamanho ${t}`,
      remover: () => toggleMultiFiltro("tamanhos", t),
    })
  })
  if (filtros.preco) {
    const intervalo = INTERVALOS_PRECO.find(i => i.value === filtros.preco)
    chipsAtivos.push({
      chave: "preco",
      rotulo: intervalo?.label ?? filtros.preco,
      remover: () => atualizarFiltro("preco", null),
    })
  }
  if (filtros.marca !== "todos") {
    chipsAtivos.push({ chave: "marca", rotulo: filtros.marca, remover: () => atualizarFiltro("marca", "todos") })
  }
  if (filtros.jogador !== "todos") {
    chipsAtivos.push({ chave: "jogador", rotulo: filtros.jogador, remover: () => atualizarFiltro("jogador", "todos") })
  }
  if (filtros.equipa !== "todos") {
    chipsAtivos.push({ chave: "equipa", rotulo: filtros.equipa, remover: () => atualizarFiltro("equipa", "todos") })
  }
  filtros.cores.forEach(cor => {
    chipsAtivos.push({
      chave: `cor-${cor}`,
      rotulo: `Cor: ${cor}`,
      remover: () => toggleMultiFiltro("cores", cor),
    })
  })
  if (filtros.novidade) {
    chipsAtivos.push({ chave: "novidade", rotulo: "Novidades", remover: () => aplicarFiltros({ ...filtros, novidade: false }) })
  }
  if (filtros.promocao) {
    chipsAtivos.push({ chave: "promocao", rotulo: "Em promoção", remover: () => aplicarFiltros({ ...filtros, promocao: false }) })
  }

  const radioTodos = (nome: string, chave: "tipo" | "marca" | "equipa" | "jogador", atual: string, rotulo: string) => (
    <label className="filtro-checkbox">
      <input
        type="radio"
        name={nome}
        checked={atual === "todos"}
        onChange={() => atualizarFiltro(chave, "todos")}
      />
      <span>{rotulo}</span>
    </label>
  )

  /* RENDER */

  return (
    <div className="produtos-page">
      <header className="produtos-cabecalho">
        <p className="produtos-eyebrow">Catálogo HOOP</p>
        <h1 className="produtos-titulo">Coleção Completa</h1>
        <p className="produtos-lead">
          Camisolas, sapatilhas e equipamento de basquetebol. Filtra por tipo, tamanho, cor e preço para encontrares o teu próximo par.
        </p>
        <p className="produtos-cabecalho-conta" aria-hidden="true">
          {produtosFiltrados.length} {produtosFiltrados.length === 1 ? "produto" : "produtos"} na coleção
        </p>
      </header>

      <a href="#resultados" className="skip-link">Saltar para os resultados</a>

      {/* Botão mobile para abrir filtros */}
      <button
        ref={toggleFiltrosRef}
        className="mobile-filtros-toggle"
        type="button"
        aria-expanded={mobileFiltrosOpen}
        aria-controls="filtros-sidebar"
        onClick={() => setMobileFiltrosOpen(!mobileFiltrosOpen)}
      >
        Filtros
        {chipsAtivos.length > 0 && (
          <span className="mobile-filtros-conta" aria-label={`${chipsAtivos.length} filtros ativos`}>{chipsAtivos.length}</span>
        )}
        <span aria-hidden="true">{mobileFiltrosOpen ? "-" : "+"}</span>
      </button>

      <div className={`produtos-filtros-container ${mobileFiltrosOpen ? "open" : ""}`}>
        <aside id="filtros-sidebar" className="produtos-filtros-sidebar" aria-label="Filtros de produtos">

          {/* Header dos filtros */}
          <div className="filtros-header">
            <h2 className="filtros-titulo">
              Filtros
              {chipsAtivos.length > 0 && (
                <span className="filtros-conta" aria-hidden="true">{chipsAtivos.length}</span>
              )}
            </h2>
            {temFiltrosAtivos(filtros) && (
              <button type="button" className="filtros-reset" onClick={resetFiltros}>
                Limpar tudo
              </button>
            )}
          </div>

          {/* TIPO */}
          <div className="filtro-seccao expansivel">
            {seccaoToggle("tipo", "Tipo")}

            {seccoesAbertas.has("tipo") && (
              <fieldset id="filtro-painel-tipo" className="filtro-conteudo">
                <legend className="sr-only">Tipo de produto</legend>
                {radioTodos("tipo", "tipo", filtros.tipo, "Todos os tipos")}
                {tiposDisponiveis.filter(t => t !== "todos").map(tipo => (
                  <label key={tipo} className="filtro-checkbox">
                    <input
                      type="radio"
                      name="tipo"
                      checked={filtros.tipo === tipo}
                      onChange={() => atualizarFiltro("tipo", tipo)}
                    />
                    <span>
                      {nomesTipos[tipo] ?? tipo.charAt(0).toUpperCase() + tipo.slice(1)}
                      {" "}
                      ({contagens.tipos[tipo] ?? 0})
                    </span>
                  </label>
                ))}
              </fieldset>
            )}
          </div>

          {/* GÉNERO */}
          <div className="filtro-seccao expansivel">
            {seccaoToggle("genero", "Género")}

            {seccoesAbertas.has("genero") && (
              <fieldset id="filtro-painel-genero" className="filtro-conteudo">
                <legend className="sr-only">Género</legend>
                {GENEROS_DISPONIVEIS.map(g => (
                  <label key={g} className="filtro-checkbox">
                    <input
                      type="checkbox"
                      checked={filtros.generos.includes(g)}
                      onChange={() => toggleMultiFiltro("generos", g)}
                    />
                    <span>{g.charAt(0).toUpperCase() + g.slice(1)}</span>
                  </label>
                ))}
              </fieldset>
            )}
          </div>

          {/* TAMANHO */}
          <div className="filtro-seccao expansivel">
            {seccaoToggle("tamanho", "Tamanho")}

            {seccoesAbertas.has("tamanho") && (
              <div id="filtro-painel-tamanho" className="filtro-conteudo">
                {GRUPOS_TAMANHO.map(grupo => (
                  <div key={grupo.rotulo} className="filtro-tamanho-grupo">
                    <p className="filtro-tamanho-rotulo">{grupo.rotulo}</p>
                    <div className="filtro-tamanhos">
                      {grupo.valores.map(t => (
                        <button
                          type="button"
                          key={t}
                          className={`filtro-tamanho-btn ${filtros.tamanhos.includes(t) ? "ativo" : ""}`}
                          aria-pressed={filtros.tamanhos.includes(t)}
                          onClick={() => toggleMultiFiltro("tamanhos", t)}
                        >
                          {t}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* PREÇO */}
          <div className="filtro-seccao expansivel">
            {seccaoToggle("preco", "Preço")}

            {seccoesAbertas.has("preco") && (
              <fieldset id="filtro-painel-preco" className="filtro-conteudo">
                <legend className="sr-only">Intervalo de preço</legend>
                <label className="filtro-checkbox">
                  <input
                    type="radio"
                    name="preco"
                    checked={filtros.preco === null}
                    onChange={() => atualizarFiltro("preco", null)}
                  />
                  <span>Todos os preços</span>
                </label>

                {INTERVALOS_PRECO.map(i => (
                  <label key={i.value} className="filtro-checkbox">
                    <input
                      type="radio"
                      name="preco"
                      checked={filtros.preco === i.value}
                      onChange={() => atualizarFiltro("preco", i.value)}
                    />
                    <span>{i.label}</span>
                  </label>
                ))}
              </fieldset>
            )}
          </div>

          {/* MARCA */}
          <div className="filtro-seccao expansivel">
            {seccaoToggle("marca", "Marca")}

            {seccoesAbertas.has("marca") && (
              <fieldset id="filtro-painel-marca" className="filtro-conteudo">
                <legend className="sr-only">Marca</legend>
                {radioTodos("marca", "marca", filtros.marca, "Todas as marcas")}
                {marcasUnicas.filter(m => m !== "todos").map(m => (
                  <label key={m} className="filtro-checkbox">
                    <input
                      type="radio"
                      name="marca"
                      checked={filtros.marca === m}
                      onChange={() => atualizarFiltro("marca", m)}
                    />
                    <span>{m} ({contagens.marcas[m] ?? 0})</span>
                  </label>
                ))}
              </fieldset>
            )}
          </div>

          {/* JOGADOR */}
          <div className="filtro-seccao expansivel">
            {seccaoToggle("jogador", "Jogador")}

            {seccoesAbertas.has("jogador") && (
              <fieldset id="filtro-painel-jogador" className="filtro-conteudo">
                <legend className="sr-only">Jogador</legend>
                {radioTodos("jogador", "jogador", filtros.jogador, "Todos os jogadores")}
                {jogadoresUnicos.filter(j => j !== "todos").map(j => (
                  <label key={j} className="filtro-checkbox">
                    <input
                      type="radio"
                      name="jogador"
                      checked={filtros.jogador === j}
                      onChange={() => atualizarFiltro("jogador", j)}
                    />
                    <span>{j} ({contagens.jogadores[j] ?? 0})</span>
                  </label>
                ))}
              </fieldset>
            )}
          </div>

          {/* EQUIPA */}
          <div className="filtro-seccao expansivel">
            {seccaoToggle("equipa", "Equipa")}

            {seccoesAbertas.has("equipa") && (
              <fieldset id="filtro-painel-equipa" className="filtro-conteudo">
                <legend className="sr-only">Equipa</legend>
                {radioTodos("equipa", "equipa", filtros.equipa, "Todas as equipas")}
                {equipasUnicas.filter(e => e !== "todos").map(e => (
                  <label key={e} className="filtro-checkbox">
                    <input
                      type="radio"
                      name="equipa"
                      checked={filtros.equipa === e}
                      onChange={() => atualizarFiltro("equipa", e)}
                    />
                    <span>{e} ({contagens.equipas[e] ?? 0})</span>
                  </label>
                ))}
              </fieldset>
            )}
          </div>

          {/* COR */}
          <div className="filtro-seccao expansivel">
            {seccaoToggle("cor", "Cor")}

            {seccoesAbertas.has("cor") && (
              <div id="filtro-painel-cor" className="filtro-conteudo">
                <div className="filtro-cores-grid">
                  {todasCores.map(cor => (
                    <button
                      type="button"
                      key={cor}
                      className={`filtro-cor-btn ${filtros.cores.includes(cor) ? "ativo" : ""}`}
                      onClick={() => toggleMultiFiltro("cores", cor)}
                      aria-label={`Filtrar por ${cor}`}
                      aria-pressed={filtros.cores.includes(cor)}
                    >
                      <span
                        className="filtro-cor-amostra"
                        style={{ backgroundColor: corParaCss(cor) }}
                        aria-hidden="true"
                      />
                      <span className="filtro-cor-nome">{cor}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* OFERTAS */}
          <div className="filtro-seccao expansivel">
            {seccaoToggle("ofertas", "Ofertas")}

            {seccoesAbertas.has("ofertas") && (
              <fieldset id="filtro-painel-ofertas" className="filtro-conteudo">
                <legend className="sr-only">Ofertas</legend>
                <label className="filtro-checkbox">
                  <input
                    type="checkbox"
                    checked={filtros.novidade}
                    onChange={e => aplicarFiltros({ ...filtros, novidade: e.target.checked })}
                  />
                  <span>Novidades</span>
                </label>

                <label className="filtro-checkbox">
                  <input
                    type="checkbox"
                    checked={filtros.promocao}
                    onChange={e => aplicarFiltros({ ...filtros, promocao: e.target.checked })}
                  />
                  <span>Em Promoção</span>
                </label>
              </fieldset>
            )}
          </div>
        </aside>

        {/* LISTA DE PRODUTOS + ORDENAÇÃO */}
        <div className="produtos-grid-container">

          {/* Resumo dos filtros ativos */}
          {chipsAtivos.length > 0 && (
            <div className="filtros-ativos">
              <span className="filtros-ativos-rotulo" id="filtros-ativos-rotulo">Filtros ativos</span>
              <ul className="filtros-ativos-lista" aria-labelledby="filtros-ativos-rotulo">
                {chipsAtivos.map(chip => (
                  <li key={chip.chave}>
                    <button
                      type="button"
                      className="filtro-chip"
                      onClick={chip.remover}
                      aria-label={`Remover filtro: ${chip.rotulo}`}
                    >
                      {chip.rotulo} <span className="filtro-chip-x" aria-hidden="true">×</span>
                    </button>
                  </li>
                ))}
              </ul>
              <button type="button" className="filtros-ativos-limpar" onClick={resetFiltros}>
                Limpar tudo
              </button>
            </div>
          )}

          {/* Header da grelha */}
          <div className="produtos-header">
            <div>
              <h2 id="resultados" ref={resultadosRef} tabIndex={-1} className="produtos-resultados-titulo">Resultados</h2>
              <p className="produtos-count" aria-live="polite" aria-atomic="true">
                {produtosFiltrados.length} produto
                {produtosFiltrados.length !== 1 ? "s" : ""} - Página {paginaAtual} de {Math.max(totalPaginas, 1)}
              </p>
            </div>

            <div className="produtos-ordenar-grupo">
              <label htmlFor="ordenar-produtos">Ordenar por</label>
              <select
                id="ordenar-produtos"
                className="produtos-ordenar"
                value={filtros.ordenar}
                onChange={e => atualizarFiltro("ordenar", e.target.value)}
              >
                <option value="relevancia">Mais relevantes</option>
                <option value="novos">Mais recentes</option>
                <option value="preco-asc">Preço: baixo → alto</option>
                <option value="preco-desc">Preço: alto → baixo</option>
                <option value="nome">Nome A-Z</option>
              </select>
            </div>
          </div>

          {/* Caso não haja produtos */}
          {produtosPaginados.length === 0 ? (
            <div className="produtos-vazio">
              <p className="produtos-vazio-eyebrow">Sem resultados</p>
              <h3 className="produtos-vazio-titulo">Nada por aqui - por agora</h3>
              <p>Nenhum produto encontrado com os filtros selecionados. Remove um filtro ou limpa tudo para veres a coleção completa.</p>
              <div className="produtos-vazio-acoes">
                <button type="button" className="filtros-reset" onClick={resetFiltros}>
                  Limpar filtros
                </button>
                <Link to="/" className="produtos-vazio-inicio">
                  Voltar ao início <span className="produto-add-seta" aria-hidden="true">→</span>
                </Link>
              </div>
            </div>
          ) : (
            <>
              {/* Grelha de produtos */}
              <div className="produtos-grid card-grid">
                {produtosPaginados.map((produto, indice) => (
                  <ProdutoCard key={produto.id} produto={produto} prioridade={paginaAtual === 1 && indice < 4} />
                ))}
              </div>

              {/* PAGINAÇÃO */}
              {totalPaginas > 1 && (
                <nav className="produtos-paginacao" aria-label="Paginação">
                  {paginaAtual > 1 ? (
                    <Link
                      className="paginacao-btn"
                      aria-label="Página anterior"
                      to={paginaHref(paginaAtual - 1)}
                      onClick={aoMudarPagina}
                    >
                      ←
                    </Link>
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
                        onClick={aoMudarPagina}
                      >
                        {item}
                      </Link>
                    )
                  ))}

                  {paginaAtual < totalPaginas ? (
                    <Link
                      className="paginacao-btn"
                      aria-label="Página seguinte"
                      to={paginaHref(paginaAtual + 1)}
                      onClick={aoMudarPagina}
                    >
                      →
                    </Link>
                  ) : (
                    <span className="paginacao-btn desativado" aria-hidden="true">→</span>
                  )}
                </nav>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}

export default Produtos;
