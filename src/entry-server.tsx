// Build-time entry used by scripts/prerender.mjs to turn every page (see
// src/routes.ts) into static HTML, so crawlers and link previews (WhatsApp,
// LinkedIn, Slack…) see the full content and the right share card.
import { StrictMode } from 'react'
import { renderToString } from 'react-dom/server'
import App from './App'
import { BUSINESS_ID, content, LOCALES, type Locale } from './i18n/content'
import { postById } from './blog/posts'
import { absoluteUrl, isIndexable, routePath, ROUTES, SITE_URL, translateRoute, type Route } from './routes'

export { ROUTES, routePath, absoluteUrl, translateRoute, isIndexable }

export function render(route: Route): string {
  return renderToString(
    <StrictMode>
      <App route={route} />
    </StrictMode>,
  )
}

const LINKEDIN_URL = 'https://www.linkedin.com/company/steel-labs-ltd'
const OG_LOCALE: Record<Locale, string> = { fi: 'fi_FI', en: 'en_US' }
const DEFAULT_LOCALE: Locale = 'fi'
const ORG_ID = `${SITE_URL}/#organization`

function esc(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}

type PageMeta = {
  title: string
  description: string
  image: string
  imageAlt: string
  type: 'website' | 'article'
}

function pageMeta(route: Route): PageMeta {
  const t = content[route.locale]
  switch (route.page) {
    case 'home':
      return {
        title: t.meta.title,
        description: t.meta.description,
        image: `${SITE_URL}/og-${route.locale}.png`,
        imageAlt: t.meta.title,
        type: 'website',
      }
    case 'blog':
      return {
        title: t.blog.metaTitle,
        description: t.blog.metaDescription,
        image: `${SITE_URL}/og-${route.locale}.png`,
        imageAlt: t.blog.metaTitle,
        type: 'website',
      }
    case 'post': {
      const post = postById(route.postId)
      const tr = post.i18n[route.locale]
      return {
        title: tr.title,
        description: tr.summary,
        image: `${SITE_URL}/${post.image[route.locale]}`,
        imageAlt: tr.title,
        type: 'article',
      }
    }
  }
}

const organization = (locale: Locale) => {
  const t = content[locale]
  return {
    '@type': 'ProfessionalService',
    '@id': ORG_ID,
    name: 'Steel Labs',
    url: absoluteUrl({ page: 'home', locale: DEFAULT_LOCALE }),
    image: `${SITE_URL}/og-${locale}.png`,
    email: 'info@steellabs.io',
    identifier: {
      '@type': 'PropertyValue',
      propertyID: 'Y-tunnus (Finnish Business ID)',
      value: BUSINESS_ID,
    },
    description: t.meta.description,
    areaServed: { '@type': 'Country', name: 'Finland' },
    sameAs: [LINKEDIN_URL],
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: t.skills.heading,
      itemListElement: t.skills.items.map((item) => ({
        '@type': 'Offer',
        itemOffered: { '@type': 'Service', name: item.title, description: item.description },
      })),
    },
  }
}

/** schema.org description of the page, so search engines know what it is. */
function structuredData(route: Route): string {
  const meta = pageMeta(route)
  const url = absoluteUrl(route)
  const graph: object[] = [organization(route.locale)]

  if (route.page === 'post') {
    const post = postById(route.postId)
    graph.push({
      '@type': 'BlogPosting',
      '@id': `${url}#article`,
      mainEntityOfPage: url,
      url,
      headline: meta.title,
      description: meta.description,
      image: meta.image,
      datePublished: post.date,
      dateModified: post.date,
      inLanguage: route.locale,
      keywords: post.tags.join(', '),
      author: { '@type': 'Person', name: post.author, jobTitle: post.authorRole, image: `${SITE_URL}/${post.authorImage}`, worksFor: { '@id': ORG_ID } },
      publisher: { '@id': ORG_ID },
    })
  } else {
    graph.push({
      '@type': route.page === 'blog' ? 'Blog' : 'WebPage',
      '@id': `${url}#webpage`,
      url,
      name: meta.title,
      description: meta.description,
      inLanguage: route.locale,
      about: { '@id': ORG_ID },
    })
  }

  const data = { '@context': 'https://schema.org', '@graph': graph }
  // `<` escaped so the JSON can never close the <script> element early
  return JSON.stringify(data).replace(/</g, '\\u003c')
}

/** Everything that differs per page inside <head>. */
export function head(route: Route): string {
  const meta = pageMeta(route)
  const url = absoluteUrl(route)
  const others = LOCALES.filter((l) => l !== route.locale)

  const lines = [
    `<title>${esc(route.page === 'post' ? `${meta.title} | Steel Labs` : meta.title)}</title>`,
    `<meta name="description" content="${esc(meta.description)}" />`,
    `<link rel="canonical" href="${url}" />`,
    // unlisted pages: reachable by link and previewable, but kept out of search
    ...(isIndexable(route) ? [] : [`<meta name="robots" content="noindex, nofollow" />`]),
    ...LOCALES.map(
      (l) => `<link rel="alternate" hreflang="${l}" href="${absoluteUrl(translateRoute(route, l))}" />`,
    ),
    `<link rel="alternate" hreflang="x-default" href="${absoluteUrl(translateRoute(route, DEFAULT_LOCALE))}" />`,
    `<meta property="og:type" content="${meta.type}" />`,
    `<meta property="og:site_name" content="Steel Labs" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:title" content="${esc(meta.title)}" />`,
    `<meta property="og:description" content="${esc(meta.description)}" />`,
    `<meta property="og:image" content="${meta.image}" />`,
    `<meta property="og:image:secure_url" content="${meta.image}" />`,
    `<meta property="og:image:type" content="image/png" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta property="og:image:alt" content="${esc(meta.imageAlt)}" />`,
    `<meta property="og:locale" content="${OG_LOCALE[route.locale]}" />`,
    ...others.map((l) => `<meta property="og:locale:alternate" content="${OG_LOCALE[l]}" />`),
  ]
  if (route.page === 'post') {
    const post = postById(route.postId)
    lines.push(
      `<meta property="article:published_time" content="${post.date}" />`,
      `<meta property="article:author" content="${esc(post.author)}" />`,
      `<meta name="author" content="${esc(post.author)}" />`,
      ...post.tags.map((tag) => `<meta property="article:tag" content="${esc(tag)}" />`),
    )
  }
  lines.push(
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${esc(meta.title)}" />`,
    `<meta name="twitter:description" content="${esc(meta.description)}" />`,
    `<meta name="twitter:image" content="${meta.image}" />`,
    `<script type="application/ld+json">${structuredData(route)}</script>`,
  )
  return lines.join('\n    ')
}
