import test from "node:test"
import assert from "node:assert/strict"
import {
  lerJsonStorage,
  lerStorage,
  removerStorage,
  escreverStorage,
} from "../src/context/storage.ts"

test("degrada sem lançar exceções quando localStorage não existe", () => {
  delete globalThis.window
  assert.deepEqual(lerStorage("carrinho"), { ok: false, value: null })
  assert.equal(escreverStorage("carrinho", "[]"), false)
  assert.equal(removerStorage("carrinho"), false)
})

test("lê e escreve dados quando o armazenamento está disponível", () => {
  const dados = new Map()
  const storage = {
    getItem: chave => dados.get(chave) ?? null,
    setItem: (chave, valor) => dados.set(chave, String(valor)),
    removeItem: chave => dados.delete(chave),
  }
  Object.defineProperty(globalThis, "window", {
    configurable: true,
    value: { localStorage: storage },
  })

  assert.equal(escreverStorage("carrinho", "[]"), true)
  assert.deepEqual(lerStorage("carrinho"), { ok: true, value: "[]" })
  assert.deepEqual(lerJsonStorage("carrinho", value => value, []), { ok: true, value: [] })
  assert.equal(removerStorage("carrinho"), true)
  assert.deepEqual(lerStorage("carrinho"), { ok: true, value: null })
})

test("recupera JSON inválido usando o valor de fallback", () => {
  Object.defineProperty(globalThis, "window", {
    configurable: true,
    value: { localStorage: { getItem: () => "{ JSON inválido" } },
  })

  assert.deepEqual(lerJsonStorage("carrinho", value => value, []), { ok: true, value: [] })
})

test("trata um acesso bloqueado ao localStorage como indisponível", () => {
  Object.defineProperty(globalThis, "window", {
    configurable: true,
    value: Object.defineProperty({}, "localStorage", {
      get() {
        throw new Error("SecurityError")
      },
    }),
  })

  assert.deepEqual(lerStorage("carrinho"), { ok: false, value: null })
  assert.equal(escreverStorage("carrinho", "[]"), false)
  assert.equal(removerStorage("carrinho"), false)
})
