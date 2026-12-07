// Runs after the client and SSR builds (see "build" in package.json).
// Writes a fully rendered page for every route (src/routes.ts) plus sitemap.xml:
//   dist/index.html                 Finnish home (site root)
//   dist/en/index.html              English home
//   dist/blog/…/index.html          blog index and posts, per language
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const dist = join(root, 'dist')
const ssrDir = join(root, 'dist-ssr')

const { render, head, ROUTES, routePath, absoluteUrl, translateRoute, isIndexable } = await import(
  pathToFileURL(join(ssrDir, 'entry-server.js')).href
)

const template = readFileSync(join(dist, 'index.html'), 'utf8')
const headBlock = /<!--head:start[\s\S]*?<!--head:end-->/
if (!headBlock.test(template) || !template.includes('<!--app-html-->')) {
  throw new Error('index.html is missing the prerender placeholders')
}

for (const route of ROUTES) {
  const path = routePath(route)
  // Assets are linked relative to the page, so deeper pages need more ../
  const depth = path.split('/').length - 1
  const assetPrefix = '../'.repeat(depth) || './'
  // Rewrite the template's own links first, before the rendered app (whose
  // links are already relative to their page) is inserted.
  const html = template
    .replace(/(href|src)="\.\//g, `$1="${assetPrefix}`)
    .replace(/<html lang="[^"]*">/, `<html lang="${route.locale}">`)
    .replace(headBlock, () => head(route))
    .replace('<!--app-html-->', () => render(route))

  const file = `${path}index.html`
  const out = join(dist, file)
  mkdirSync(dirname(out), { recursive: true })
  writeFileSync(out, html)
  console.log(`prerendered ${route.locale} ${route.page} -> dist/${file}`)
}

// One <url> per page; alternates link the language versions of the same page.
const today = new Date().toISOString().slice(0, 10)
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${ROUTES.filter(isIndexable).map((route) => {
  const alternates = ['fi', 'en']
    .map(
      (l) =>
        `    <xhtml:link rel="alternate" hreflang="${l}" href="${absoluteUrl(translateRoute(route, l))}"/>`,
    )
    .join('\n')
  return `  <url>
    <loc>${absoluteUrl(route)}</loc>
    <lastmod>${today}</lastmod>
${alternates}
    <xhtml:link rel="alternate" hreflang="x-default" href="${absoluteUrl(translateRoute(route, 'fi'))}"/>
  </url>`
}).join('\n')}
</urlset>
`
writeFileSync(join(dist, 'sitemap.xml'), sitemap)
console.log('wrote dist/sitemap.xml')

rmSync(ssrDir, { recursive: true, force: true })
