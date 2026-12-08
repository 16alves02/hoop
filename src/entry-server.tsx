/* eslint-disable react-refresh/only-export-components */
import { StaticRouter } from "react-router-dom"
import { prerender } from "react-dom/static"
import AppServer from "./AppServer"

// Renderiza uma rota pública para HTML estático durante o build
// (scripts/prerender.mjs). Os providers começam vazios e só leem o
// armazenamento local em efeitos, que não correm no servidor.
export async function render(url: string): Promise<string> {
  const { prelude } = await prerender(
    <StaticRouter location={url}>
      <AppServer />
    </StaticRouter>,
  )
  return new Response(prelude).text()
}

export { rotasPrerender, buildSitemapXml, buildRobotsTxt, headSeo, metaParaRota, SITE_URL } from "./seo/routes"
