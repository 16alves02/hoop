import test from "node:test"
import assert from "node:assert/strict"
import { readFile } from "node:fs/promises"
import catalogue from "../src/data/produtos.json" with { type: "json" }

test("sitemap includes every product detail route exactly once", async () => {
  const sitemap = await readFile(new URL("../public/sitemap.xml", import.meta.url), "utf8")
  const urls = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => match[1])
  const productUrls = urls.filter((url) => /\/produto\/\d+$/.test(url))

  assert.equal(new Set(urls).size, urls.length, "sitemap must not contain duplicate URLs")
  assert.equal(productUrls.length, catalogue.length)

  for (const product of catalogue) {
    const expectedUrl = "https://hoop-16alves02.netlify.app/produto/" + product.id
    assert.ok(productUrls.includes(expectedUrl), "missing product route " + product.id)
  }
})

test("robots disallows the checkout root as well as nested checkout routes", async () => {
  const robots = await readFile(new URL("../public/robots.txt", import.meta.url), "utf8")
  assert.match(robots, /^Disallow: \/checkout$/m)
  assert.match(robots, /^Disallow: \/checkout\/$/m)
})
