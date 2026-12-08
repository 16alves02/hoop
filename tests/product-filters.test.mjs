import test from "node:test"
import assert from "node:assert/strict"
import catalogue from "../src/data/produtos.json" with { type: "json" }
import {
  getAvailableProductTypes,
  isNewProduct,
  isPromotionalProduct,
  matchesPriceRange,
  matchesProductType,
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
