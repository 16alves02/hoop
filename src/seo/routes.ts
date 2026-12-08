import produtos from "../data/produtos.json" with { type: "json" }
import { perguntas } from "../data/faq.ts"
import { optimizedImageUrl } from "../utils/imageCdn.ts"
import type { Produto } from "../data/produtos"

// Fonte única de metadados SEO: usada pelo prerender (build) e pelo cliente
// (navegações SPA). A HOOP é uma loja de demonstração académica, por isso o
// JSON-LD de produto não inclui offers nem avaliações agregadas.
export const SITE_URL = "https://hoop-16alves02.netlify.app"
export const SITE_NOME = "HOOP Store"

export interface RouteMeta {
  path: string
  title: string
  description: string
  indexable: boolean
  ogType: "website" | "product"
  image: string
  jsonLd: unknown[]
  preload?: { imagesrcset: string; imagesizes: string; media?: string }[]
}

const imagemOgPadrao = `${SITE_URL}/og-hoop.png`

function jsonLdOrganizacao(): unknown[] {
  return [
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: SITE_NOME,
      url: `${SITE_URL}/`,
      inLanguage: "pt-PT",
    },
    {
      "@context": "https://schema.org",
      "@type": "Organization",
      name: SITE_NOME,
      url: `${SITE_URL}/`,
      logo: `${SITE_URL}/img/logo/Logo-HOOP2.png`,
    },
  ]
}

function jsonLdProdutos(): unknown[] {
  return [
    {
      "@context": "https://schema.org",
      "@type": "ItemList",
      name: "Catálogo HOOP Store",
      numberOfItems: (produtos as Produto[]).length,
      itemListElement: (produtos as Produto[]).map((produto, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: produto.nome,
        url: `${SITE_URL}/produto/${produto.id}`,
      })),
    },
  ]
}

function jsonLdFaq(): unknown[] {
  return [
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: perguntas.map(item => ({
        "@type": "Question",
        name: item.pergunta,
        acceptedAnswer: { "@type": "Answer", text: item.resposta },
      })),
    },
  ]
}

export function metaProduto(produto: Produto): RouteMeta {
  const preco = new Intl.NumberFormat("pt-PT", { style: "currency", currency: "EUR" }).format(produto.preco)
  const partes = [produto.marca, produto.jogador, produto.equipa].filter(Boolean).join(", ")
  let description = `${produto.nome}${partes ? ` (${partes})` : ""} por ${preco} na HOOP Store. ${produto.descricao}`
  if (description.length > 155) description = `${description.slice(0, 152).trimEnd()}...`
  const imagemPrincipal = produto.imagens[0] ?? ""
  return {
    path: `/produto/${produto.id}`,
    title: `${produto.nome} | ${SITE_NOME}`,
    description,
    indexable: true,
    ogType: "product",
    image: `${SITE_URL}${optimizedImageUrl(imagemPrincipal, 1200, 630, "jpg")}`,
    preload: [{
      imagesrcset: [480, 720, 960].map(largura => `${optimizedImageUrl(imagemPrincipal, largura)} ${largura}w`).join(", "),
      imagesizes: "(max-width: 992px) 100vw, 50vw",
    }],
    jsonLd: [
      {
        "@context": "https://schema.org",
        "@type": "Product",
        name: produto.nome,
        description: produto.descricao,
        sku: `HOOP-${produto.id}`,
        category: produto.categoria,
        ...(produto.marca ? { brand: { "@type": "Brand", name: produto.marca } } : {}),
        image: produto.imagens.map(imagem => `${SITE_URL}${imagem}`),
      },
      {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Início", item: `${SITE_URL}/` },
          { "@type": "ListItem", position: 2, name: "Produtos", item: `${SITE_URL}/produtos` },
          { "@type": "ListItem", position: 3, name: produto.nome, item: `${SITE_URL}/produto/${produto.id}` },
        ],
      },
    ],
  }
}

// Espelha exatamente os <source> do hero em Home.tsx (mesmos URLs e media),
// para o preload nunca descarregar uma variante diferente da usada.
const preloadHero = [
  {
    media: "(max-width: 768px)",
    imagesrcset: "/.netlify/images?url=%2Fimg%2Fhero-camisolas.png&w=640&q=68&fm=webp 640w, /.netlify/images?url=%2Fimg%2Fhero-camisolas.png&w=900&q=68&fm=webp 900w",
    imagesizes: "100vw",
  },
  {
    media: "(min-width: 769px)",
    imagesrcset: "/.netlify/images?url=%2Fimg%2Fhero-camisolas.png&w=960&q=72&fm=webp 960w, /.netlify/images?url=%2Fimg%2Fhero-camisolas.png&w=1280&q=72&fm=webp 1280w, /.netlify/images?url=%2Fimg%2Fhero-camisolas.png&w=1600&q=72&fm=webp 1600w",
    imagesizes: "100vw",
  },
]

export const ROTAS_INDEXAVEIS: RouteMeta[] = [
  {
    path: "/",
    title: `${SITE_NOME} - Basquetebol, camisolas NBA e sapatilhas`,
    description: "HOOP Store: camisolas NBA, sapatilhas e equipamento de basquetebol. Explora a coleção, os destaques e as novidades da loja de demonstração.",
    indexable: true,
    ogType: "website",
    image: imagemOgPadrao,
    jsonLd: jsonLdOrganizacao(),
    preload: preloadHero,
  },
  {
    path: "/produtos",
    title: `Produtos | ${SITE_NOME}`,
    description: "Catálogo completo da HOOP Store: camisolas, sapatilhas, equipamento, lifestyle e acessórios de basquetebol com filtros por marca, equipa, jogador, tamanho e cor.",
    indexable: true,
    ogType: "website",
    image: imagemOgPadrao,
    jsonLd: jsonLdProdutos(),
  },
  {
    path: "/sobre",
    title: `Sobre | ${SITE_NOME}`,
    description: "Conhece a HOOP: um projeto académico dedicado ao basquetebol, ao desenvolvimento web e ao design de e-commerce.",
    indexable: true,
    ogType: "website",
    image: imagemOgPadrao,
    jsonLd: jsonLdOrganizacao(),
  },
  {
    path: "/contacto",
    title: `Contacto | ${SITE_NOME}`,
    description: "Fala com a HOOP Store através do formulário de contacto ou dos canais indicados nesta página.",
    indexable: true,
    ogType: "website",
    image: imagemOgPadrao,
    jsonLd: [],
  },
  {
    path: "/faq",
    title: `Perguntas Frequentes | ${SITE_NOME}`,
    description: "Respostas às perguntas mais comuns sobre a HOOP Store: catálogo, simulação de compras, carrinho e conta.",
    indexable: true,
    ogType: "website",
    image: imagemOgPadrao,
    jsonLd: jsonLdFaq(),
  },
  {
    path: "/guia-de-compra",
    title: `Guia de Compra | ${SITE_NOME}`,
    description: "Como funciona a simulação de compra na HOOP Store, do carrinho à confirmação da encomenda.",
    indexable: true,
    ogType: "website",
    image: imagemOgPadrao,
    jsonLd: [],
  },
  {
    path: "/guia-de-tamanhos",
    title: `Guia de Tamanhos | ${SITE_NOME}`,
    description: "Tabelas de tamanhos de sapatilhas, roupa e camisolas NBA para homem, mulher e criança na HOOP Store.",
    indexable: true,
    ogType: "website",
    image: imagemOgPadrao,
    jsonLd: [],
  },
  {
    path: "/privacidade",
    title: `Privacidade | ${SITE_NOME}`,
    description: "Como a HOOP Store trata os dados guardados no navegador: carrinho, favoritos, sessão simulada e rascunho de entrega.",
    indexable: true,
    ogType: "website",
    image: imagemOgPadrao,
    jsonLd: [],
  },
  {
    path: "/termos",
    title: `Termos | ${SITE_NOME}`,
    description: "Termos de utilização da HOOP Store, projeto académico de demonstração de e-commerce de basquetebol.",
    indexable: true,
    ogType: "website",
    image: imagemOgPadrao,
    jsonLd: [],
  },
  {
    path: "/legal",
    title: `Informação Legal | ${SITE_NOME}`,
    description: "Informação legal sobre a HOOP Store e a natureza académica e demonstrativa do projeto.",
    indexable: true,
    ogType: "website",
    image: imagemOgPadrao,
    jsonLd: [],
  },
]

const ROTAS_PRIVADAS: Record<string, string> = {
  "/carrinho": "Carrinho",
  "/favoritos": "Favoritos",
  "/perfil": "Perfil",
  "/login": "Iniciar Sessão",
  "/signup": "Criar Conta",
  "/checkout/login": "Checkout - Sessão",
  "/checkout/entrega": "Checkout - Entrega",
  "/checkout/pagamento": "Checkout - Pagamento",
  "/checkout/sucesso": "Checkout - Conclusão",
}

export function metaParaRota(pathname: string): RouteMeta {
  const estatica = ROTAS_INDEXAVEIS.find(rota => rota.path === pathname)
  if (estatica) return estatica

  const produtoMatch = pathname.match(/^\/produto\/(\d+)$/)
  if (produtoMatch) {
    const produto = (produtos as Produto[]).find(p => p.id === Number(produtoMatch[1]))
    if (produto) return metaProduto(produto)
  }

  if (pathname.startsWith("/pesquisa/")) {
    const termo = decodeURIComponent(pathname.slice("/pesquisa/".length))
    return {
      path: pathname,
      title: `Pesquisa: ${termo} | ${SITE_NOME}`,
      description: `Resultados da pesquisa por ${termo} na HOOP Store.`,
      indexable: false,
      ogType: "website",
      image: imagemOgPadrao,
      jsonLd: [],
    }
  }

  const tituloPrivado = ROTAS_PRIVADAS[pathname]
  if (tituloPrivado) {
    return {
      path: pathname,
      title: `${tituloPrivado} | ${SITE_NOME}`,
      description: `${tituloPrivado} na HOOP Store.`,
      indexable: false,
      ogType: "website",
      image: imagemOgPadrao,
      jsonLd: [],
    }
  }

  return {
    path: pathname,
    title: `Página não encontrada | ${SITE_NOME}`,
    description: "A página que procuras não existe na HOOP Store.",
    indexable: false,
    ogType: "website",
    image: imagemOgPadrao,
    jsonLd: [],
  }
}

export function rotasPrerender(): RouteMeta[] {
  return [...ROTAS_INDEXAVEIS, ...(produtos as Produto[]).map(metaProduto)]
}

export function buildSitemapXml(): string {
  const urls = rotasPrerender().map(rota => `  <url><loc>${SITE_URL}${rota.path === "/" ? "/" : rota.path}</loc></url>`)
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>\n`
}

export function buildRobotsTxt(): string {
  return `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`
}

export function canonicalDe(meta: RouteMeta): string {
  return `${SITE_URL}${meta.path === "/" ? "/" : meta.path}`
}

export function escaparHtml(valor: string): string {
  return valor
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
}

export function headSeo(meta: RouteMeta): string {
  const canonical = canonicalDe(meta)
  const robots = meta.indexable ? "index, follow" : "noindex, follow"
  const jsonLd = meta.jsonLd.length > 0
    ? `<script type="application/ld+json" id="hoop-jsonld">${JSON.stringify(meta.jsonLd).replaceAll("<", "\\u003c")}</script>`
    : ""
  const preload = (meta.preload ?? [])
    .map(item => `<link rel="preload" as="image" fetchpriority="high"${item.media ? ` media="${escaparHtml(item.media)}"` : ""} imagesrcset="${escaparHtml(item.imagesrcset)}" imagesizes="${escaparHtml(item.imagesizes)}">`)
    .join("\n    ")
  return [
    `<title>${escaparHtml(meta.title)}</title>`,
    `<meta name="description" content="${escaparHtml(meta.description)}">`,
    `<meta name="robots" content="${robots}">`,
    `<link rel="canonical" href="${canonical}">`,
    `<meta property="og:type" content="${meta.ogType}">`,
    `<meta property="og:site_name" content="${SITE_NOME}">`,
    `<meta property="og:locale" content="pt_PT">`,
    `<meta property="og:title" content="${escaparHtml(meta.title)}">`,
    `<meta property="og:description" content="${escaparHtml(meta.description)}">`,
    `<meta property="og:url" content="${canonical}">`,
    `<meta property="og:image" content="${escaparHtml(meta.image)}">`,
    `<meta name="twitter:card" content="summary_large_image">`,
    `<meta name="twitter:title" content="${escaparHtml(meta.title)}">`,
    `<meta name="twitter:description" content="${escaparHtml(meta.description)}">`,
    `<meta name="twitter:image" content="${escaparHtml(meta.image)}">`,
    preload,
    jsonLd,
  ].filter(Boolean).join("\n    ")
}
