import { mkdir, readFile, writeFile } from "node:fs/promises"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"
import { buildRobotsTxt, buildSitemapXml, headSeo, render, rotasPrerender } from "../dist-server/entry-server.js"

// Prerender das rotas públicas: gera HTML estático com conteúdo, metadados
// por rota e CSS da rota, mais sitemap.xml, robots.txt e o shell SPA
// (noindex) usado pelas rotas privadas/dinâmicas no Netlify.
const raiz = fileURLToPath(new URL("..", import.meta.url))
const dist = join(raiz, "dist")

const template = await readFile(join(dist, "index.html"), "utf8")
const manifest = JSON.parse(await readFile(join(dist, ".vite", "manifest.json"), "utf8"))

const PAGINA_DA_ROTA = {
  "/produtos": "src/pages/Produtos.tsx",
  "/sobre": "src/pages/Sobre.tsx",
  "/contacto": "src/pages/Contacto.tsx",
  "/faq": "src/pages/FAQ.tsx",
  "/guia-de-compra": "src/pages/GuiaDeCompra.tsx",
  "/guia-de-tamanhos": "src/pages/GuiaDeTamanhos.tsx",
  "/privacidade": "src/pages/Privacidade.tsx",
  "/termos": "src/pages/Termos.tsx",
  "/legal": "src/pages/Legal.tsx",
}

function cssDaRota(path) {
  const chave = path.startsWith("/produto/") ? "src/pages/ProdutoDetalhes.tsx" : PAGINA_DA_ROTA[path]
  if (!chave) return []
  return manifest[chave]?.css ?? []
}

function limparHead(html) {
  return html
    .replace(/<title>.*?<\/title>/s, "")
    .replace(/<meta name="description"[^>]*>/g, "")
    .replace(/<meta name="robots"[^>]*>/g, "")
    .replace(/<link rel="canonical"[^>]*>/g, "")
    .replace(/<meta property="og:[^>]*>/g, "")
    .replace(/<meta name="twitter:[^>]*>/g, "")
    .replace(/<link rel="preload" as="image"[^>]*>/g, "")
    .replace(/<script type="application\/ld\+json"[^>]*>.*?<\/script>/gs, "")
}

function montarPagina(meta, conteudo) {
  const css = cssDaRota(meta.path)
    .map(ficheiro => `<link rel="stylesheet" href="/${ficheiro}">`)
    .join("\n    ")
  return limparHead(template)
    .replace("</head>", `    ${headSeo(meta)}\n    ${css}\n  </head>`)
    .replace('<div id="root"></div>', `<div id="root">${conteudo}</div>`)
}

// O React pode emitir limites Suspense diferidos (template + conteúdo
// oculto + script $RC) mesmo sem nada suspender de forma assíncrona.
// Para SEO e primeira pintura, desdobramos esses limites: o conteúdo
// real passa a estar inline entre os marcadores de limite prontos,
// que é o que a hidratação espera de um limite resolvido.
function extrairConteudoOculto(html, id) {
  const marcador = `<div hidden id="S:${id}">`
  const inicio = html.indexOf(marcador)
  if (inicio === -1) return null
  const re = /<\/?div(\s[^>]*)?>/g
  re.lastIndex = inicio + marcador.length
  let profundidade = 1
  let fecho
  while ((fecho = re.exec(html)) !== null) {
    profundidade += fecho[0].startsWith("</") ? -1 : 1
    if (profundidade === 0) break
  }
  if (!fecho) return null
  return {
    conteudo: html.slice(inicio + marcador.length, fecho.index),
    inicio,
    fim: fecho.index + fecho[0].length,
  }
}

function desdobrarLimites(html) {
  let resultado = html
  const padrao = /<!--\$\?--><template id="B:(\d+)"><\/template>[\s\S]*?<!--\/\$-->/
  let correspondencia
  while ((correspondencia = padrao.exec(resultado)) !== null) {
    const id = correspondencia[1]
    const oculto = extrairConteudoOculto(resultado, id)
    if (!oculto) break
    resultado = resultado.slice(0, correspondencia.index)
      + `<!--$-->${oculto.conteudo}<!--/$-->`
      + resultado.slice(correspondencia.index + correspondencia[0].length)
    const ocultoDepois = extrairConteudoOculto(resultado, id)
    if (ocultoDepois) {
      resultado = resultado.slice(0, ocultoDepois.inicio) + resultado.slice(ocultoDepois.fim)
    }
    resultado = resultado.replace(`<script>$RC("B:${id}","S:${id}")</script>`, "")
  }
  return resultado
}

const rotas = rotasPrerender()
for (const meta of rotas) {
  const conteudo = desdobrarLimites(await render(meta.path))
  const destino = meta.path === "/" ? join(dist, "index.html") : join(dist, `${meta.path.slice(1)}.html`)
  await mkdir(dirname(destino), { recursive: true })
  await writeFile(destino, montarPagina(meta, conteudo))
}

const shell = limparHead(template)
  .replace("</head>", `    <title>HOOP Store</title>\n    <meta name="robots" content="noindex, follow">\n  </head>`)
await writeFile(join(dist, "spa-shell.html"), shell)
await writeFile(join(dist, "sitemap.xml"), buildSitemapXml())
await writeFile(join(dist, "robots.txt"), buildRobotsTxt())

console.log(`Prerender: ${rotas.length} rotas públicas + spa-shell + sitemap + robots`)
