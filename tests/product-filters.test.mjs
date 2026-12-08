import test from "node:test"
import assert from "node:assert/strict"
import catalogue from "../src/data/produtos.json" with { type: "json" }
import {
  contarFaceta,
  derivarTamanhos,
  filtrarProdutos,
  filtrosParaParams,
  getAvailableProductTypes,
  interpretarFiltros,
  isNewProduct,
  isPromotionalProduct,
  matchesGenero,
  matchesPriceRange,
  matchesProductType,
  ordenarProdutos,
} from "../src/context/productFilters.ts"

const products = [
  { id: 1, tipo: "camisola", novidade: true, promocao: false, preco: 39.99, nome: "Camisola clássica" },
  { id: 2, tipo: "sapatilhas", novidade: false, promocao: true, preco: 89.99, nome: "Sapatilhas" },
  { id: 3, tipo: "equipamento", novidade: true, promocao: false, preco: 129.99, nome: "Equipamento" },
  { id: 4, tipo: "lifestyle", novidade: false, promocao: false, preco: 24.99, nome: "Lifestyle novo 2025" },
  { id: 5, tipo: "acessorio", novidade: true, promocao: true, preco: 19.99, nome: "Acessório" },
]

test("deriva os tipos de produto dos dados, sem categorias inventadas", () => {
  assert.deepEqual(getAvailableProductTypes(products), [
    "todos", "camisola", "sapatilhas", "equipamento", "lifestyle", "acessorio",
  ])
})

test("filtra cada tipo pelo slug exato do catálogo", () => {
  assert.equal(products.filter(product => matchesProductType(product, "sapatilhas")).length, 1)
  assert.equal(products.filter(product => matchesProductType(product, "bola")).length, 0)
  assert.equal(products.filter(product => matchesProductType(product, "todos")).length, products.length)
})

test("novidades e promoções usam exclusivamente as flags do catálogo", () => {
  assert.deepEqual(products.filter(isNewProduct).map(product => product.id), [1, 3, 5])
  assert.deepEqual(products.filter(isPromotionalProduct).map(product => product.id), [2, 5])
  assert.equal(isNewProduct({ novidade: false }), false)
  assert.equal(isPromotionalProduct({ promocao: false }), false)
})


test("mantém os filtros alinhados com os 66 produtos reais do catálogo", () => {
  assert.equal(catalogue.length, 66)
  assert.deepEqual(getAvailableProductTypes(catalogue), [
    "todos", "camisola", "sapatilhas", "equipamento", "lifestyle", "acessorio",
  ])
  assert.equal(catalogue.filter(isNewProduct).length, 12)
  assert.equal(catalogue.filter(isPromotionalProduct).length, 3)

  const counts = Object.fromEntries(
    getAvailableProductTypes(catalogue)
      .filter(type => type !== "todos")
      .map(type => [type, catalogue.filter(product => matchesProductType(product, type)).length]),
  )
  assert.deepEqual(counts, {
    camisola: 8,
    sapatilhas: 11,
    equipamento: 8,
    lifestyle: 24,
    acessorio: 15,
  })
})


test("price ranges have exclusive lower bounds and no boundary duplicates", () => {
  assert.equal(matchesPriceRange(0, "0-50"), true)
  assert.equal(matchesPriceRange(50, "0-50"), true)
  assert.equal(matchesPriceRange(50, "50-100"), false)
  assert.equal(matchesPriceRange(50.01, "50-100"), true)
  assert.equal(matchesPriceRange(100, "50-100"), true)
  assert.equal(matchesPriceRange(100, "100-200"), false)
  assert.equal(matchesPriceRange(100.01, "100-200"), true)
  assert.equal(matchesPriceRange(200, "100-200"), true)
  assert.equal(matchesPriceRange(200, "200+"), false)
  assert.equal(matchesPriceRange(200.01, "200+"), true)
  assert.equal(matchesPriceRange(-1, "0-50"), false)
  assert.equal(matchesPriceRange(Number.NaN, "0-50"), false)
  assert.equal(matchesPriceRange(10, "unknown"), false)
})

const listas = {
  tipos: ["todos", "camisola", "sapatilhas"],
  marcas: ["todos", "Nike", "Mitchell & Ness"],
  equipas: ["todos", "Chicago Bulls"],
  jogadores: ["todos", "Michael Jordan"],
  tamanhos: ["XS", "S", "M", "42", "6A"],
  cores: ["vermelho", "azul claro"],
}

test("canonicaliza parâmetros da URL com maiúsculas, acentos e duplicados", () => {
  const filtros = interpretarFiltros(
    new URLSearchParams("tipo=Camisola&marca=nike&genero=crianca&genero=CRIANÇA&tamanho=s&tamanho=42&cor=Vermelho&preco=foo&ordenar=foo&pagina=abc&novidade=sim&lixo=1"),
    listas,
  )
  assert.equal(filtros.tipo, "camisola")
  assert.equal(filtros.marca, "Nike")
  assert.deepEqual(filtros.generos, ["criança"])
  assert.deepEqual(filtros.tamanhos, ["S", "42"])
  assert.deepEqual(filtros.cores, ["vermelho"])
  assert.equal(filtros.preco, null)
  assert.equal(filtros.ordenar, "relevancia")
  assert.equal(filtros.pagina, 1)
  assert.equal(filtros.novidade, true)
})

test("valores desconhecidos caem para o padrão em vez de esvaziar a loja", () => {
  const filtros = interpretarFiltros(new URLSearchParams("tipo=inexistente&genero=foo&pagina=-5"), listas)
  assert.equal(filtros.tipo, "todos")
  assert.deepEqual(filtros.generos, [])
  assert.equal(filtros.pagina, 1)
})

test("serializa filtros canónicos de forma estável e omite padrões", () => {
  const filtros = interpretarFiltros(new URLSearchParams("marca=Nike&pagina=2&tipo=todos"), listas)
  assert.equal(filtrosParaParams(filtros).toString(), "marca=Nike&pagina=2")
  assert.equal(filtrosParaParams(interpretarFiltros(new URLSearchParams(""), listas)).toString(), "")
})

test("deriva tamanhos dos dados agrupados por roupa, calçado e criança", () => {
  const derivados = derivarTamanhos([
    { tamanhos: ["M", "XS", "42"] },
    { tamanhos: ["6A", "14A", "33"] },
    { tamanhos: ["S", "42"] },
    {},
  ])
  assert.deepEqual(derivados.roupa, ["XS", "S", "M"])
  assert.deepEqual(derivados.calcado, ["33", "42"])
  assert.deepEqual(derivados.crianca, ["6A", "14A"])
})

test("género unisex corresponde a homem, mulher e unisex", () => {
  assert.equal(matchesGenero("unisex", ["homem"]), true)
  assert.equal(matchesGenero("unisex", ["mulher"]), true)
  assert.equal(matchesGenero("unisex", ["unisex"]), true)
  assert.equal(matchesGenero("unisex", ["criança"]), false)
  assert.equal(matchesGenero("homem", ["unisex"]), false)
  assert.equal(matchesGenero(null, ["homem"]), false)
  assert.equal(matchesGenero("homem", []), true)
})

test("ordenação por mais recentes coloca as novidades reais primeiro", () => {
  const ordenados = ordenarProdutos(products, "novos")
  assert.deepEqual(ordenados.map(p => p.id), [5, 3, 1, 4, 2])
})

test("contagens de faceta são contextuais aos restantes filtros", () => {
  const base = interpretarFiltros(new URLSearchParams("tipo=camisola"), listas)
  const contagens = contarFaceta(
    [
      { ...products[0], marca: "Nike" },
      { ...products[1], marca: "Nike" },
      { ...products[2], marca: "Adidas" },
    ],
    base,
    "marca",
    ["Nike", "Adidas"],
  )
  assert.deepEqual(contagens, { Nike: 1, Adidas: 0 })
})

test("filtragem combinada respeita género, tamanho e cor", () => {
  const filtros = interpretarFiltros(new URLSearchParams("genero=criança&tamanho=6A&cor=vermelho"), listas)
  const resultado = filtrarProdutos([
    { id: 10, tipo: "equipamento", nome: "Kit", preco: 50, genero: "criança", tamanhos: ["6A"], cores: ["vermelho"] },
    { id: 11, tipo: "equipamento", nome: "Kit adulto", preco: 50, genero: "homem", tamanhos: ["M"], cores: ["vermelho"] },
  ], filtros)
  assert.deepEqual(resultado.map(p => p.id), [10])
})
