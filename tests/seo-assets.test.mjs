import test from "node:test"
import assert from "node:assert/strict"
import { readFile } from "node:fs/promises"
import catalogue from "../src/data/produtos.json" with { type: "json" }
import {
  buildRobotsTxt,
  buildSitemapXml,
  canonicalDe,
  headSeo,
  metaParaRota,
  metaProduto,
} from "../src/seo/routes.ts"

test("sitemap gerado inclui cada produto exatamente uma vez e só rotas públicas", () => {
  const urls = [...buildSitemapXml().matchAll(/<loc>(.*?)<\/loc>/g)].map(match => match[1])
  const productUrls = urls.filter(url => /\/produto\/\d+$/.test(url))

  assert.equal(new Set(urls).size, urls.length, "sitemap must not contain duplicate URLs")
  assert.equal(urls.length, catalogue.length + 10)
  assert.equal(productUrls.length, catalogue.length)
  assert.ok(urls.every(url => !/\/(carrinho|favoritos|perfil|login|signup|checkout|pesquisa)/.test(url)))

  for (const product of catalogue) {
    assert.ok(productUrls.includes("https://hoop-16alves02.netlify.app/produto/" + product.id), "missing product route " + product.id)
  }
})

test("robots permite rastrear tudo e aponta para o sitemap", () => {
  const robots = buildRobotsTxt()
  assert.match(robots, /^Allow: \/$/m)
  assert.match(robots, /^Sitemap: https:\/\/hoop-16alves02\.netlify\.app\/sitemap\.xml$/m)
  assert.doesNotMatch(robots, /^Disallow:/m)
})

test("rotas privadas e de pesquisa são noindex; produtos têm canonical próprio", () => {
  for (const rota of ["/carrinho", "/favoritos", "/perfil", "/login", "/signup", "/checkout/pagamento", "/pesquisa/jordan", "/rota-inexistente"]) {
    assert.equal(metaParaRota(rota).indexable, false, rota)
  }
  const produto = metaProduto(catalogue[0])
  assert.equal(produto.indexable, true)
  assert.equal(canonicalDe(produto), `https://hoop-16alves02.netlify.app/produto/${catalogue[0].id}`)
  assert.match(produto.title, /HOOP Store$/)
  assert.ok(produto.description.length <= 158)
})

test("JSON-LD de produto não inventa ofertas nem avaliações agregadas", () => {
  const [produtoLd] = metaProduto(catalogue[0]).jsonLd
  assert.equal(produtoLd["@type"], "Product")
  assert.equal("offers" in produtoLd, false)
  assert.equal("aggregateRating" in produtoLd, false)
  assert.doesNotThrow(() => JSON.parse(JSON.stringify(metaProduto(catalogue[0]).jsonLd)))
})

test("headSeo escapa caracteres especiais e marca noindex", () => {
  const head = headSeo(metaParaRota("/carrinho"))
  assert.match(head, /<meta name="robots" content="noindex, follow">/)
  const rick = catalogue.find(p => p.nome.includes("&"))
  if (rick) {
    assert.match(headSeo(metaProduto(rick)), /&amp;/)
  }
})

test("_redirects envia rotas privadas para o shell SPA e não mascara produtos", async () => {
  const redirects = await readFile(new URL("../public/_redirects", import.meta.url), "utf8")
  assert.match(redirects, /^\/checkout\/\* \/spa-shell\.html 200$/m)
  assert.match(redirects, /^\/pesquisa\/\* \/spa-shell\.html 200$/m)
  assert.doesNotMatch(redirects, /^\/produto\/\*/m)
  assert.doesNotMatch(redirects, /\/index\.html 200/)
})

test("_headers define noindex nas rotas privadas, CSP e cache", async () => {
  const headers = await readFile(new URL("../public/_headers", import.meta.url), "utf8")
  assert.match(headers, /X-Robots-Tag: noindex, follow/)
  assert.match(headers, /Content-Security-Policy: default-src 'self'; script-src 'self'/)
  assert.match(headers, /frame-src https:\/\/open\.spotify\.com/)
  assert.match(headers, /Cache-Control: public, max-age=31536000, immutable/)
})
