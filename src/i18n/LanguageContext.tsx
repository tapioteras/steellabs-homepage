import { createContext, useContext, useMemo, type ReactNode } from 'react'
import { content, type Content, type Locale } from './content'
import type { Route } from '../routes'

// Each page has its own URL per language (see src/routes.ts), so the route
// and its locale are fixed per page: they come from main.tsx /
// entry-server.tsx, and switching language is a normal link.

type LanguageContextValue = {
  locale: Locale
  route: Route
  t: Content
}

const LanguageContext = createContext<LanguageContextValue | null>(null)

export function LanguageProvider({ route, children }: { route: Route; children: ReactNode }) {
  const value = useMemo<LanguageContextValue>(
    () => ({ locale: route.locale, route, t: content[route.locale] }),
    [route],
  )

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
}

export function useLanguage() {
  const ctx = useContext(LanguageContext)
  if (!ctx) throw new Error('useLanguage must be used within a LanguageProvider')
  return ctx
}
