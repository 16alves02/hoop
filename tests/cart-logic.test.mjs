import test from "node:test"
import assert from "node:assert/strict"
import {
  adicionarItemCarrinho,
  atualizarQuantidadeCarrinho,
  serializarCarrinho,
  validarCarrinhoGuardado,
} from "../src/context/carrinhoLogic.ts"

const jersey = {
  id: 1, tipo: "camisola", nome: "Camisola", preco: 50, categoria: "NBA",
  imagens: ["/camisola.png"], descricao: "Teste", tamanhos: ["S", "M", "L"],
}
const ball = {
  id: 2, tipo: "equipamento", nome: "Bola", preco: 30, categoria: "Basket",
  imagens: ["/bola.png"], descricao: "Teste",
}
const catalogue = [jersey, ball]

test("descarta do carrinho guardado produtos que exigem tamanho sem tamanho válido", () => {
  const restored = validarCarrinhoGuardado([
    { id: 1, quantidade: 1 },
    { id: 1, quantidade: 1, tamanho: "XXL" },
    { id: 1, quantidade: 2, tamanho: "M" },
    { id: 2, quantidade: 1 },
    { id: 2, quantidade: 1, tamanho: "M" },
  ], catalogue)

  assert.deepEqual(restored.map(item => [item.id, item.tamanho, item.quantidade]), [
    [1, "M", 2],
    [2, undefined, 1],
  ])
})

test("limita quantidades restauradas e combina linhas repetidas por produto e tamanho", () => {
  const restored = validarCarrinhoGuardado([
    { id: 1, quantidade: 70, tamanho: "S" },
    { id: 1, quantidade: 50, tamanho: "S" },
    { id: 2, quantidade: 99 },
    { id: 2, quantidade: 1 },
  ], catalogue)

  assert.deepEqual(restored.map(item => item.quantidade), [99, 99])
})

test("não permite quantidades fracionárias, zero ou acima do limite", () => {
  const initial = [{ ...ball, quantidade: 1 }]
  assert.equal(atualizarQuantidadeCarrinho(initial, 2, 1.5), initial)
  assert.equal(atualizarQuantidadeCarrinho(initial, 2, 0), initial)
  assert.equal(atualizarQuantidadeCarrinho(initial, 2, 100), initial)
  assert.equal(atualizarQuantidadeCarrinho(initial, 2, 99)[0].quantidade, 99)
})

test("adicionar produto com tamanho combina apenas a mesma variante", () => {
  const initial = [{ ...jersey, quantidade: 1, tamanho: "M" }]
  const next = adicionarItemCarrinho(initial, jersey, "M")
  assert.equal(next.length, 1)
  assert.equal(next[0].quantidade, 2)
  assert.equal(adicionarItemCarrinho(next, jersey, "L").length, 2)
})

test("não adiciona variantes sem tamanho ou com tamanho incompatível", () => {
  const empty = []
  assert.equal(adicionarItemCarrinho(empty, jersey), empty)
  assert.equal(adicionarItemCarrinho(empty, jersey, "XXL"), empty)
  assert.equal(adicionarItemCarrinho(empty, ball, "M"), empty)
  assert.equal(adicionarItemCarrinho(empty, jersey, "M").length, 1)
  assert.equal(adicionarItemCarrinho(empty, ball).length, 1)
})

test("não altera o carrinho quando a variante já está no limite de 99", () => {
  const cheio = [{ ...jersey, quantidade: 99, tamanho: "M" }]
  assert.equal(adicionarItemCarrinho(cheio, jersey, "M"), cheio)
  assert.notEqual(adicionarItemCarrinho(cheio, jersey, "L"), cheio)
})

test("serializa o carrinho apenas com id, quantidade e tamanho", () => {
  const itens = [
    { ...jersey, quantidade: 2, tamanho: "M" },
    { ...ball, quantidade: 1 },
  ]
  assert.equal(
    serializarCarrinho(itens),
    JSON.stringify([
      { id: 1, quantidade: 2, tamanho: "M" },
      { id: 2, quantidade: 1 },
    ]),
  )
  // A forma mínima é aceite pela validação e reconstruída do catálogo.
  const restaurado = validarCarrinhoGuardado(JSON.parse(serializarCarrinho(itens)), catalogue)
  assert.equal(restaurado.length, 2)
  assert.equal(restaurado[0].preco, jersey.preco)
})
