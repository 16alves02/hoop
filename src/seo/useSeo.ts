import { useEffect } from "react"
import { canonicalDe, type RouteMeta } from "./routes"

function definirMeta(seletor: string, criar: () => HTMLElement, valor: string) {
  let elemento = document.head.querySelector<HTMLElement>(seletor)
  if (!elemento) {
    elemento = criar()
    document.head.appendChild(elemento)
  }
  elemento.setAttribute("content", valor)
}

function definirLink(rel: string, href: string) {
  let elemento = document.head.querySelector<HTMLLinkElement>(`link[rel="${rel}"]`)
  if (!elemento) {
    elemento = document.createElement("link")
    elemento.rel = rel
    document.head.appendChild(elemento)
  }
  elemento.href = href
}

// Mantém título, descrição, canonical, robots, Open Graph e JSON-LD alinhados
// com a rota atual durante navegações SPA (o HTML inicial vem do prerender).
export function useSeo(meta: RouteMeta) {
  useEffect(() => {
    document.title = meta.title
    const canonical = canonicalDe(meta)
    definirMeta('meta[name="description"]', () => {
      const el = document.createElement("meta")
      el.name = "description"
      return el
    }, meta.description)
    definirMeta('meta[name="robots"]', () => {
      const el = document.createElement("meta")
      el.name = "robots"
      return el
    }, meta.indexable ? "index, follow" : "noindex, follow")
    definirLink("canonical", canonical)
    definirMeta('meta[property="og:type"]', () => {
      const el = document.createElement("meta")
      el.setAttribute("property", "og:type")
      return el
    }, meta.ogType)
    definirMeta('meta[property="og:title"]', () => {
      const el = document.createElement("meta")
      el.setAttribute("property", "og:title")
      return el
    }, meta.title)
    definirMeta('meta[property="og:description"]', () => {
      const el = document.createElement("meta")
      el.setAttribute("property", "og:description")
      return el
    }, meta.description)
    definirMeta('meta[property="og:url"]', () => {
      const el = document.createElement("meta")
      el.setAttribute("property", "og:url")
      return el
    }, canonical)
    definirMeta('meta[property="og:image"]', () => {
      const el = document.createElement("meta")
      el.setAttribute("property", "og:image")
      return el
    }, meta.image)
    definirMeta('meta[name="twitter:title"]', () => {
      const el = document.createElement("meta")
      el.name = "twitter:title"
      return el
    }, meta.title)
    definirMeta('meta[name="twitter:description"]', () => {
      const el = document.createElement("meta")
      el.name = "twitter:description"
      return el
    }, meta.description)
    definirMeta('meta[name="twitter:image"]', () => {
      const el = document.createElement("meta")
      el.name = "twitter:image"
      return el
    }, meta.image)

    const existente = document.getElementById("hoop-jsonld")
    if (meta.jsonLd.length > 0) {
      const script = existente ?? document.createElement("script")
      script.id = "hoop-jsonld"
      script.setAttribute("type", "application/ld+json")
      script.textContent = JSON.stringify(meta.jsonLd)
      if (!existente) document.head.appendChild(script)
    } else if (existente) {
      existente.remove()
    }
  }, [meta])
}
