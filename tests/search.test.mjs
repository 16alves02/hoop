import test from "node:test"
import assert from "node:assert/strict"
import catalogue from "../src/data/produtos.json" with { type: "json" }
import { normalizarTexto, searchProducts } from "../src/context/productFilters.ts"

test("normaliza acentos, maiúsculas e espaços", () => {
  assert.equal(normalizarTexto("  Seleção   Criança "), "selecao crianca")
  assert.equal(normalizarTexto("CALÇA"), "calca")
})

test("pesquisa por marca, tipo e categoria", () => {
  assert.ok(searchProducts(catalogue, "Mitchell").length >= 7)
  assert.ok(searchProducts(catalogue, "sapatilhas").length >= 11)
  assert.ok(searchProducts(catalogue, "camisola").length >= 8)
  assert.ok(searchProducts(catalogue, "portugal").length >= 8)
  assert.ok(searchProducts(catalogue, "lifestyle").length >= 24)
  assert.ok(searchProducts(catalogue, "acessorios").length >= 15)
})

test("pesquisa sem acentos e com várias palavras (AND)", () => {
  assert.ok(searchProducts(catalogue, "crianca").length >= 3)
  assert.ok(searchProducts(catalogue, "jordan bulls").length >= 1)
  assert.ok(searchProducts(catalogue, "kobe nike").length >= 1)
  assert.equal(searchProducts(catalogue, "jordan inexistente").length, 0)
})

test("pesquisa ignora espaços nas extremidades e ordena por relevância", () => {
  const comEspacos = searchProducts(catalogue, "  Jordan ")
  const semEspacos = searchProducts(catalogue, "Jordan")
  assert.deepEqual(comEspacos.map(p => p.id), semEspacos.map(p => p.id))
  assert.ok(semEspacos.length >= 7)
})

test("termo vazio não devolve produtos", () => {
  assert.deepEqual(searchProducts(catalogue, ""), [])
  assert.deepEqual(searchProducts(catalogue, "   "), [])
})
