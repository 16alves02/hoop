import test from "node:test"
import assert from "node:assert/strict"
import {
  gerarIdEncomenda,
  getOrderHistoryStorageKey,
  isCheckoutDelivery,
  isValidCheckoutCity,
  isCheckoutSuccessState,
  validarHistoricoEncomendas,
} from "../src/context/checkoutAccess.ts"

const entrega = {
  nome: "Pessoa de Teste",
  email: "teste@example.com",
  morada: "Rua de Teste, 10",
  cidade: "Coimbra",
  codigoPostal: "3000-000",
  telefone: "912345678",
}

test("aceita dados de entrega completos", () => {
  assert.equal(isCheckoutDelivery(entrega), true)
})

test("rejeita dados de entrega ausentes ou incompletos", () => {
  assert.equal(isCheckoutDelivery(null), false)
  assert.equal(isCheckoutDelivery(undefined), false)
  assert.equal(isCheckoutDelivery({ ...entrega, morada: " " }), false)
  assert.equal(isCheckoutDelivery({ ...entrega, telefone: 123456789 }), false)
  assert.equal(isCheckoutDelivery({ ...entrega, codigoPostal: "3000000" }), false)
  assert.equal(isCheckoutDelivery({ ...entrega, telefone: "812345678" }), false)
  assert.equal(isCheckoutDelivery({ ...entrega, email: "email-invalido" }), false)
})

test("aceita localidades com acentos, apóstrofos, pontos e números", () => {
  assert.equal(isCheckoutDelivery({ ...entrega, cidade: "L'Água" }), true)
  assert.equal(isCheckoutDelivery({ ...entrega, cidade: "São João 2" }), true)
})

test("rejeita localidades demasiado curtas ou com símbolos inválidos", () => {
  assert.equal(isCheckoutDelivery({ ...entrega, cidade: "A" }), false)
  assert.equal(isCheckoutDelivery({ ...entrega, cidade: "Coimbra!" }), false)
})

test("aceita apenas estado de sucesso com total finito e entrega completa", () => {
  assert.equal(isCheckoutSuccessState({ totalPago: 42.5, entrega }), true)
  assert.equal(isCheckoutSuccessState({ totalPago: 42.5, entrega, encomendaId: "ORD-1" }), true)
  assert.equal(isCheckoutSuccessState({ totalPago: 0, entrega }), false)
  assert.equal(isCheckoutSuccessState({ totalPago: 42.5, entrega, encomendaId: " " }), false)
})

test("rejeita acesso direto, totais inválidos e dados de entrega incompletos", () => {
  assert.equal(isCheckoutSuccessState(null), false)
  assert.equal(isCheckoutSuccessState({ totalPago: 42.5 }), false)
  assert.equal(isCheckoutSuccessState({ totalPago: Number.NaN, entrega }), false)
  assert.equal(isCheckoutSuccessState({ totalPago: Infinity, entrega }), false)
  assert.equal(isCheckoutSuccessState({ totalPago: -1, entrega }), false)
  assert.equal(isCheckoutSuccessState({ totalPago: 42.5, entrega: {} }), false)
})

test("rejeita emails e códigos postais formalmente inválidos", () => {
  assert.equal(isCheckoutDelivery({ ...entrega, email: "a@b..c" }), false)
  assert.equal(isCheckoutDelivery({ ...entrega, email: "a@b.c" }), false)
  assert.equal(isCheckoutDelivery({ ...entrega, codigoPostal: "0000-000" }), false)
})

test("aceita telemóvel com indicativo +351", () => {
  assert.equal(isCheckoutDelivery({ ...entrega, telefone: "+351 912 345 678" }), true)
  assert.equal(isCheckoutDelivery({ ...entrega, telefone: "00351912345678" }), true)
})

test("filtra o histórico para manter apenas registos válidos", () => {
  const valid = { id: "ORD-1", data: "08/12/2026", total: 25.5, itens: 2, status: "simulada" }
  const result = validarHistoricoEncomendas([
    valid,
    { ...valid, total: Number.NaN },
    { ...valid, itens: -1 },
    { ...valid, status: "inventado" },
    { ...valid, status: "entregue" },
    { ...valid, data: "ontem" },
    { ...valid, total: 0 },
    null,
  ])

  assert.deepEqual(result, [valid])
})

test("isola o histórico por conta e normaliza o email", () => {
  assert.equal(
    getOrderHistoryStorageKey(" Pessoa@Example.com "),
    "hoop_encomendas:pessoa@example.com",
  )
  assert.notEqual(
    getOrderHistoryStorageKey("pessoa-a@example.com"),
    getOrderHistoryStorageKey("pessoa-b@example.com"),
  )
})

test("partilha a validação de localidades com o formulário de entrega", () => {
  for (const cidade of ["Coimbra", "L'Água", "São João 2", "V.N. de Gaia", "Oliveira de Azeméis"]) {
    assert.equal(isValidCheckoutCity(cidade), true, cidade)
    assert.equal(isCheckoutDelivery({ ...entrega, cidade }), true, cidade)
  }

  for (const cidade of ["A", "Coimbra!", "123", ""]) {
    assert.equal(isValidCheckoutCity(cidade), false, cidade)
  }
})

test("gera ids de encomenda únicos e bem formados", () => {
  const agora = Date.UTC(2026, 11, 8, 20, 0, 0)
  const ids = new Set(Array.from({ length: 200 }, () => gerarIdEncomenda(agora)))
  assert.equal(ids.size, 200)
  for (const id of ids) assert.match(id, /^ORD-[0-9A-Z]+-[0-9A-Z]{6}$/)
})
