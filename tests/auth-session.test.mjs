import test from "node:test"
import assert from "node:assert/strict"
import { validarUserGuardado } from "../src/context/AuthContextValue.ts"

test("aceita e normaliza uma sessão demonstrativa guardada", () => {
  assert.deepEqual(
    validarUserGuardado({ nome: "  Pessoa  ", email: " Pessoa@Example.com ", provider: "email" }),
    { nome: "Pessoa", email: "pessoa@example.com", provider: "email" },
  )
})

test("rejeita sessões guardadas com email inválido ou provider desconhecido", () => {
  assert.equal(validarUserGuardado({ nome: "Pessoa", email: "invalido", provider: "email" }), null)
  assert.equal(validarUserGuardado({ nome: "Pessoa", email: "a@b..c", provider: "google" }), null)
  assert.equal(validarUserGuardado({ nome: "Pessoa", email: "pessoa@example.com", provider: "facebook" }), null)
  assert.equal(validarUserGuardado({ nome: " ", email: "pessoa@example.com", provider: "email" }), null)
  assert.equal(validarUserGuardado(null), null)
  assert.equal(validarUserGuardado("pessoa@example.com"), null)
})
