export interface ProductFilterFlags {
  tipo: string
  novidade?: boolean
  promocao?: boolean
}

export function getAvailableProductTypes(products: readonly Pick<ProductFilterFlags, "tipo">[]): string[] {
  return ["todos", ...new Set(products.map(product => product.tipo).filter(Boolean))]
}

export function matchesProductType(product: Pick<ProductFilterFlags, "tipo">, selectedType: string): boolean {
  return selectedType === "todos" || product.tipo === selectedType
}

export function isNewProduct(product: Pick<ProductFilterFlags, "novidade">): boolean {
  return product.novidade === true
}

export function isPromotionalProduct(product: Pick<ProductFilterFlags, "promocao">): boolean {
  return product.promocao === true
}

export function matchesPriceRange(price: number, range: string): boolean {
  if (!Number.isFinite(price) || price < 0) return false
  switch (range) {
    case "0-50": return price <= 50
    case "50-100": return price > 50 && price <= 100
    case "100-200": return price > 100 && price <= 200
    case "200+": return price > 200
    default: return false
  }
}

export const INTERVALOS_PRECO = [
  { value: "0-50", label: "Até 50 €" },
  { value: "50-100", label: "Mais de 50 € até 100 €" },
  { value: "100-200", label: "Mais de 100 € até 200 €" },
  { value: "200+", label: "Mais de 200 €" },
] as const

export const ORDENACOES = ["relevancia", "novos", "preco-asc", "preco-desc", "nome"] as const

export const GENEROS_DISPONIVEIS = ["homem", "mulher", "criança", "unisex"] as const

// Nomes de cor do catálogo (português) traduzidos para valores CSS reais.
export const CORES_CSS: Record<string, string> = {
  "amarelo": "#f4c542",
  "azul": "#2f6fd0",
  "azul claro": "#7ec8e3",
  "branco": "#ffffff",
  "cinzento": "#8a8a8a",
  "dourado": "#d4af37",
  "laranja": "#f97316",
  "prateado": "#c0c0c0",
  "preto": "#1a1a1a",
  "rosa": "#ec7fa5",
  "roxo": "#7c4dbd",
  "verde": "#2e9e5b",
  "verde menta": "#7fe3c0",
  "vermelho": "#d63a2f",
  "vermelho neon": "#ff3131",
}

export function corParaCss(cor: string): string {
  return CORES_CSS[cor.trim().toLowerCase()] ?? "#888888"
}

// Normaliza texto para pesquisa: minúsculas, sem acentos, espaços colapsados.
export function normalizarTexto(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .trim()
    .replace(/\s+/g, " ")
}

interface ProdutoPesquisavel {
  id: number
  nome: string
  tipo: string
  categoria: string
  descricao: string
  jogador?: string
  equipa?: string
  marca?: string
  genero?: string | null
  cores?: string[]
}

const NOMES_TIPOS_PESQUISA: Record<string, string> = {
  camisola: "camisolas jersey",
  sapatilhas: "sapatilhas ténis tenis",
  equipamento: "equipamento",
  lifestyle: "lifestyle",
  acessorio: "acessórios acessorios",
}

function pontuarToken(produto: ProdutoPesquisavel, token: string): number {
  const campos: Array<[string | undefined, number]> = [
    [produto.nome, 4],
    [produto.jogador, 4],
    [produto.equipa, 3],
    [produto.marca, 3],
    [produto.tipo, 2],
    [NOMES_TIPOS_PESQUISA[produto.tipo], 2],
    [produto.categoria, 2],
    [produto.genero ?? undefined, 1],
    [produto.cores?.join(" "), 1],
    [produto.descricao, 1],
  ]
  let melhor = 0
  for (const [campo, peso] of campos) {
    if (!campo) continue
    const normalizado = normalizarTexto(campo)
    if (normalizado.split(" ").includes(token)) melhor = Math.max(melhor, peso + 1)
    else if (normalizado.includes(token)) melhor = Math.max(melhor, peso)
  }
  return melhor
}

// Pesquisa por tokens (AND), sem acentos, sobre os campos relevantes do
// catálogo, ordenada por relevância. Termo vazio devolve lista vazia.
export function searchProducts<T extends ProdutoPesquisavel>(products: readonly T[], termo: string): T[] {
  const tokens = normalizarTexto(termo).split(" ").filter(Boolean)
  if (tokens.length === 0) return []

  const pontuados: Array<{ produto: T; pontos: number }> = []
  for (const produto of products) {
    let pontos = 0
    let corresponde = true
    for (const token of tokens) {
      const pontosToken = pontuarToken(produto, token)
      if (pontosToken === 0) {
        corresponde = false
        break
      }
      pontos += pontosToken
    }
    if (corresponde) pontuados.push({ produto, pontos })
  }

  return pontuados
    .sort((a, b) => b.pontos - a.pontos || a.produto.id - b.produto.id)
    .map(item => item.produto)
}

const ORDEM_ROUPA = ["XS", "S", "M", "L", "XL", "XXL", "XXXL"]

export interface TamanhosDerivados {
  roupa: string[]
  calcado: string[]
  crianca: string[]
  todos: string[]
}

// Tamanhos oferecidos no filtro, derivados dos dados (nunca dessincronizados).
export function derivarTamanhos(products: readonly { tamanhos?: string[] }[]): TamanhosDerivados {
  const roupa = new Set<string>()
  const calcado = new Set<string>()
  const crianca = new Set<string>()

  for (const produto of products) {
    for (const tamanho of produto.tamanhos ?? []) {
      if (/^\d+A$/i.test(tamanho)) crianca.add(tamanho.toUpperCase())
      else if (/^\d+$/.test(tamanho)) calcado.add(tamanho)
      else roupa.add(tamanho.toUpperCase())
    }
  }

  const roupaOrdenada = [...roupa].sort((a, b) => {
    const ia = ORDEM_ROUPA.indexOf(a)
    const ib = ORDEM_ROUPA.indexOf(b)
    return (ia === -1 ? ORDEM_ROUPA.length : ia) - (ib === -1 ? ORDEM_ROUPA.length : ib) || a.localeCompare(b, "pt-PT")
  })
  const calcadoOrdenado = [...calcado].sort((a, b) => Number(a) - Number(b))
  const criancaOrdenada = [...crianca].sort((a, b) => parseInt(a, 10) - parseInt(b, 10))

  return {
    roupa: roupaOrdenada,
    calcado: calcadoOrdenado,
    crianca: criancaOrdenada,
    todos: [...roupaOrdenada, ...calcadoOrdenado, ...criancaOrdenada],
  }
}

export interface FiltrosProdutos {
  tipo: string
  marca: string
  equipa: string
  jogador: string
  generos: string[]
  tamanhos: string[]
  cores: string[]
  preco: string | null
  novidade: boolean
  promocao: boolean
  ordenar: string
  pagina: number
}

export interface ListasFiltros {
  tipos: string[]
  marcas: string[]
  equipas: string[]
  jogadores: string[]
  tamanhos: string[]
  cores: string[]
}

function canonicoUnico(valor: string | null, permitidos: readonly string[]): string {
  if (!valor) return "todos"
  const encontrado = permitidos.find(p => normalizarTexto(p) === normalizarTexto(valor))
  return encontrado ?? "todos"
}

function canonicoMultiplo(valores: string[], permitidos: readonly string[]): string[] {
  const resultado: string[] = []
  for (const valor of valores) {
    const encontrado = permitidos.find(p => normalizarTexto(p) === normalizarTexto(valor))
    if (encontrado && !resultado.includes(encontrado)) resultado.push(encontrado)
  }
  return resultado
}

// Interpreta os parâmetros da URL de forma canónica: maiúsculas/acentos são
// corrigidos, valores desconhecidos caem para o padrão e chaves estranhas
// são ignoradas. A página é validada como inteiro positivo (o clamp para o
// total de páginas é feito por quem conhece os resultados).
export function interpretarFiltros(params: URLSearchParams, listas: ListasFiltros): FiltrosProdutos {
  const precoBruto = params.get("preco")
  const ordenarBruto = params.get("ordenar")
  const paginaBruta = Number(params.get("pagina") ?? "1")

  return {
    tipo: canonicoUnico(params.get("tipo"), listas.tipos),
    marca: canonicoUnico(params.get("marca"), listas.marcas),
    equipa: canonicoUnico(params.get("equipa"), listas.equipas),
    jogador: canonicoUnico(params.get("jogador"), listas.jogadores),
    generos: canonicoMultiplo(params.getAll("genero"), GENEROS_DISPONIVEIS),
    tamanhos: canonicoMultiplo(params.getAll("tamanho"), listas.tamanhos),
    cores: canonicoMultiplo(params.getAll("cor"), listas.cores),
    preco: INTERVALOS_PRECO.some(i => i.value === precoBruto) ? precoBruto : null,
    novidade: params.get("novidade") === "sim",
    promocao: params.get("promocao") === "sim",
    ordenar: ORDENACOES.includes(ordenarBruto as typeof ORDENACOES[number]) ? (ordenarBruto as string) : "relevancia",
    pagina: Number.isSafeInteger(paginaBruta) && paginaBruta > 0 ? paginaBruta : 1,
  }
}

// Serializa os filtros canónicos de volta para a URL (ordem de chaves fixa).
export function filtrosParaParams(filtros: FiltrosProdutos): URLSearchParams {
  const params = new URLSearchParams()
  if (filtros.tipo !== "todos") params.set("tipo", filtros.tipo)
  filtros.generos.forEach(g => params.append("genero", g))
  filtros.tamanhos.forEach(t => params.append("tamanho", t))
  if (filtros.marca !== "todos") params.set("marca", filtros.marca)
  if (filtros.jogador !== "todos") params.set("jogador", filtros.jogador)
  if (filtros.equipa !== "todos") params.set("equipa", filtros.equipa)
  filtros.cores.forEach(c => params.append("cor", c))
  if (filtros.preco) params.set("preco", filtros.preco)
  if (filtros.novidade) params.set("novidade", "sim")
  if (filtros.promocao) params.set("promocao", "sim")
  if (filtros.ordenar !== "relevancia") params.set("ordenar", filtros.ordenar)
  if (filtros.pagina > 1) params.set("pagina", String(filtros.pagina))
  return params
}

export function temFiltrosAtivos(filtros: FiltrosProdutos): boolean {
  return filtros.tipo !== "todos"
    || filtros.marca !== "todos"
    || filtros.equipa !== "todos"
    || filtros.jogador !== "todos"
    || filtros.generos.length > 0
    || filtros.tamanhos.length > 0
    || filtros.cores.length > 0
    || filtros.preco !== null
    || filtros.novidade
    || filtros.promocao
}

interface ProdutoFiltravel extends ProductFilterFlags {
  id: number
  nome: string
  preco: number
  marca?: string
  equipa?: string
  jogador?: string
  genero?: string | null
  tamanhos?: string[]
  cores?: string[]
}

export function matchesGenero(generoProduto: string | null | undefined, selecionados: readonly string[]): boolean {
  if (selecionados.length === 0) return true
  if (!generoProduto) return false
  if (generoProduto === "unisex") {
    return selecionados.includes("unisex") || selecionados.includes("homem") || selecionados.includes("mulher")
  }
  return selecionados.includes(generoProduto)
}

// Aplica os filtros; `excluir` ignora uma faceta (para contagens contextuais).
export function filtrarProdutos<T extends ProdutoFiltravel>(
  products: readonly T[],
  filtros: FiltrosProdutos,
  excluir?: "tipo" | "marca" | "equipa" | "jogador",
): T[] {
  return products.filter(p => {
    if (excluir !== "tipo" && !matchesProductType(p, filtros.tipo)) return false
    if (excluir !== "marca" && filtros.marca !== "todos" && p.marca !== filtros.marca) return false
    if (excluir !== "equipa" && filtros.equipa !== "todos" && p.equipa !== filtros.equipa) return false
    if (excluir !== "jogador" && filtros.jogador !== "todos" && p.jogador !== filtros.jogador) return false
    if (!matchesGenero(p.genero, filtros.generos)) return false
    if (filtros.tamanhos.length && !p.tamanhos?.some(t => filtros.tamanhos.includes(t))) return false
    if (filtros.cores.length && !p.cores?.some(c => filtros.cores.includes(c.toLowerCase()))) return false
    if (filtros.preco && !matchesPriceRange(p.preco, filtros.preco)) return false
    if (filtros.novidade && !isNewProduct(p)) return false
    if (filtros.promocao && !isPromotionalProduct(p)) return false
    return true
  })
}

export function ordenarProdutos<T extends ProdutoFiltravel>(products: readonly T[], ordenacao: string): T[] {
  const ordenados = [...products]
  switch (ordenacao) {
    case "preco-asc":
      ordenados.sort((a, b) => a.preco - b.preco || a.id - b.id)
      break
    case "preco-desc":
      ordenados.sort((a, b) => b.preco - a.preco || a.id - b.id)
      break
    case "nome":
      ordenados.sort((a, b) => a.nome.localeCompare(b.nome, "pt-PT") || a.id - b.id)
      break
    case "novos":
      // Novidades primeiro (flag real), depois os restantes por id descendente.
      ordenados.sort((a, b) => Number(isNewProduct(b)) - Number(isNewProduct(a)) || b.id - a.id)
      break
  }
  return ordenados
}

// Contagens contextuais de uma faceta: quantos produtos restariam ao
// selecionar cada valor, mantendo os restantes filtros.
export function contarFaceta<T extends ProdutoFiltravel>(
  products: readonly T[],
  filtros: FiltrosProdutos,
  campo: "tipo" | "marca" | "equipa" | "jogador",
  valores: readonly string[],
): Record<string, number> {
  const base = filtrarProdutos(products, filtros, campo)
  const contagens: Record<string, number> = {}
  for (const valor of valores) {
    contagens[valor] = base.filter(p => p[campo] === valor).length
  }
  return contagens
}
