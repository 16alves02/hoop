import test from "node:test"
import assert from "node:assert/strict"
import {
  adicionarAosFavoritos,
  removerDosFavoritos,
  serializarFavoritos,
  validarFavoritosGuardados,
} from "../src/context/favoritosLogic.ts"

const first = { id: 1, nome: "Camisola", preco: 50 }
const second = { id: 2, nome: "Bola", preco: 30 }
const catalogue = [first, second]

test("adiciona favoritos sem criar IDs duplicados", () => {
  const initial = [first]
  assert.deepEqual(adicionarAosFavoritos(initial, second), [first, second])
  assert.equal(adicionarAosFavoritos(initial, first), initial)
})

test("remove apenas o produto correspondente", () => {
  assert.deepEqual(removerDosFavoritos([first, second], 1), [second])
  assert.deepEqual(removerDosFavoritos([first, second], 99), [first, second])
})

test("restaura IDs válidos usando os dados canónicos do catálogo", () => {
  const restored = validarFavoritosGuardados([
    { id: 2, nome: "Nome adulterado", preco: 0 },
    { id: 1 },
    { id: 2 },
    { id: 99 },
    { id: "1" },
    null,
    "inválido",
  ], catalogue)

  assert.deepEqual(restored, [first, second])
  assert.equal(restored[1].nome, "Bola")
  assert.equal(restored[1].preco, 30)
})

test("usa lista vazia quando o valor guardado não é um array", () => {
  assert.deepEqual(validarFavoritosGuardados(null, catalogue), [])
  assert.deepEqual(validarFavoritosGuardados({}, catalogue), [])
})

test("serializa os favoritos apenas com ids e reconstrói do catálogo", () => {
  assert.equal(serializarFavoritos([first, second]), JSON.stringify([{ id: 1 }, { id: 2 }]))
  assert.deepEqual(
    validarFavoritosGuardados(JSON.parse(serializarFavoritos([second])), catalogue),
    [second],
  )
})
