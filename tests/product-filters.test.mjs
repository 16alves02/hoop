import test from "node:test"
import assert from "node:assert/strict"
import {
  getAvailableProductTypes,
  isNewProduct,
  isPromotionalProduct,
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
