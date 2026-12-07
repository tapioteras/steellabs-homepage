// Every page of the site, in both languages. Paths are relative to the site
// root and end in "/" (each page is prerendered to <path>/index.html).
//
//   fi                                  en
//   /                                   /en/
//   /blog/                              /en/blog/
//   /blog/<fi-slug>/                    /en/blog/<en-slug>/
//
// Links between pages are relative (see relativeHref), so the same build
// works on steellabs.io and on the github.io subpath.
import { LOCALES, type Locale } from './i18n/content'
import { blogIsPublic, postById, posts } from './blog/posts'

export const SITE_URL = 'https://steellabs.io'

export type Route =
  | { page: 'home'; locale: Locale }
  | { page: 'blog'; locale: Locale }
  | { page: 'post'; locale: Locale; postId: string }

const LOCALE_PREFIX: Record<Locale, string> = { fi: '', en: 'en/' }

export function routePath(route: Route): string {
  const prefix = LOCALE_PREFIX[route.locale]
  switch (route.page) {
    case 'home':
      return prefix
    case 'blog':
      return `${prefix}blog/`
    case 'post':
      return `${prefix}blog/${postById(route.postId).i18n[route.locale].slug}/`
  }
}

export const ROUTES: Route[] = LOCALES.flatMap((locale): Route[] => [
  { page: 'home', locale },
  { page: 'blog', locale },
  ...posts.map((post): Route => ({ page: 'post', locale, postId: post.id })),
])

/** Whether search engines may index the page and it belongs in the sitemap. */
export function isIndexable(route: Route): boolean {
  if (route.page === 'blog') return blogIsPublic
  if (route.page === 'post') return !postById(route.postId).unlisted
  return true
}

export function absoluteUrl(route: Route): string {
  return `${SITE_URL}/${routePath(route)}`
}

/** The same page in another language. */
export function translateRoute(route: Route, locale: Locale): Route {
  return { ...route, locale }
}

/** Relative href from one page to another, optionally with a #hash. */
export function relativeHref(from: Route, to: Route, hash = ''): string {
  const depth = routePath(from).split('/').length - 1
  const href = '../'.repeat(depth) + routePath(to)
  return (href || './') + hash
}

/** Relative href from a page to a static file under public/. */
export function assetHref(from: Route, file: string): string {
  return '../'.repeat(routePath(from).split('/').length - 1) + file
}

/** Finds the page for a URL path; tolerates a deploy subpath and index.html. */
export function routeFromPath(pathname: string): Route {
  let path = pathname.replace(/index\.html$/, '')
  if (!path.endsWith('/')) path += '/'
  let best: Route = { page: 'home', locale: 'fi' }
  let bestLength = -1
  for (const route of ROUTES) {
    const candidate = `/${routePath(route)}`
    if (path.endsWith(candidate) && candidate.length > bestLength) {
      best = route
      bestLength = candidate.length
    }
  }
  return best
}
