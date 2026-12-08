import test from "node:test"
import assert from "node:assert/strict"
import { existsSync } from "node:fs"
import { fileURLToPath } from "node:url"
import catalogue from "../src/data/produtos.json" with { type: "json" }
import { CORES_CSS, derivarTamanhos } from "../src/context/productFilters.ts"

const publicDir = fileURLToPath(new URL("../public", import.meta.url))

test("catálogo tem 66 produtos com ids únicos e positivos", () => {
  assert.equal(catalogue.length, 66)
  const ids = catalogue.map(p => p.id)
  assert.equal(new Set(ids).size, ids.length)
  assert.ok(ids.every(id => Number.isSafeInteger(id) && id > 0))
})

test("cada produto tem nome, tipo, categoria, descrição e preço válidos", () => {
  for (const produto of catalogue) {
    assert.ok(typeof produto.nome === "string" && produto.nome.trim(), `produto ${produto.id} sem nome`)
    assert.ok(typeof produto.tipo === "string" && produto.tipo.trim(), `produto ${produto.id} sem tipo`)
    assert.ok(typeof produto.categoria === "string" && produto.categoria.trim(), `produto ${produto.id} sem categoria`)
    assert.ok(typeof produto.descricao === "string" && produto.descricao.trim().length >= 20, `produto ${produto.id} com descrição curta`)
    assert.ok(Number.isFinite(produto.preco) && produto.preco > 0, `produto ${produto.id} com preço inválido`)
  }
})

test("promoções têm preço original superior ao preço atual", () => {
  for (const produto of catalogue) {
    if (produto.promocao) {
      assert.ok(
        Number.isFinite(produto.precoOriginal) && produto.precoOriginal > produto.preco,
        `produto ${produto.id} em promoção sem preço original válido`,
      )
    }
  }
})

test("todas as imagens referenciadas existem em public/", () => {
  for (const produto of catalogue) {
    assert.ok(Array.isArray(produto.imagens) && produto.imagens.length >= 1, `produto ${produto.id} sem imagens`)
    for (const imagem of produto.imagens) {
      assert.ok(imagem.startsWith("/img/"), `produto ${produto.id} com imagem fora de /img/: ${imagem}`)
      assert.ok(existsSync(publicDir + decodeURIComponent(imagem)), `imagem em falta: ${imagem}`)
    }
  }
})

test("géneros, tamanhos, cores e reviews estão dentro dos domínios esperados", () => {
  const generos = new Set(["homem", "mulher", "criança", "unisex", null, undefined])
  const tamanhosOferecidos = new Set(derivarTamanhos(catalogue).todos)
  for (const produto of catalogue) {
    assert.ok(generos.has(produto.genero), `produto ${produto.id} com género inválido`)
    for (const tamanho of produto.tamanhos ?? []) {
      assert.ok(tamanhosOferecidos.has(tamanho), `produto ${produto.id} com tamanho não oferecido: ${tamanho}`)
    }
    for (const cor of produto.cores ?? []) {
      assert.ok(cor in CORES_CSS, `produto ${produto.id} com cor sem valor CSS: ${cor}`)
    }
    for (const review of produto.reviews ?? []) {
      assert.ok(Number.isSafeInteger(review.estrelas) && review.estrelas >= 1 && review.estrelas <= 5,
        `produto ${produto.id} com review fora de 1-5`)
    }
    if ("novidade" in produto) assert.equal(typeof produto.novidade, "boolean")
    if ("promocao" in produto) assert.equal(typeof produto.promocao, "boolean")
  }
})
