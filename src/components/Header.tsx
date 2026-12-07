import Logo from './Logo'
import LanguageSwitcher from './LanguageSwitcher'
import { useLanguage } from '../i18n/LanguageContext'
import { relativeHref } from '../routes'
import { blogIsPublic } from '../blog/posts'

export default function Header() {
  const { t, locale, route } = useLanguage()
  const home = { page: 'home', locale } as const
  const onHome = route.page === 'home'

  // Home-page anchors become links back to the home page from other pages.
  // #yhteys is the footer, which every page has.
  const hrefFor = (href: string, page?: 'blog') => {
    if (page === 'blog') return relativeHref(route, { page: 'blog', locale })
    if (onHome || href === '#yhteys') return href
    return relativeHref(route, home, href)
  }

  const isCurrent = (page?: 'blog') =>
    page === 'blog' && (route.page === 'blog' || route.page === 'post')

  return (
    <header className="site-header">
      <a href={onHome ? '#top' : relativeHref(route, home)} className="brand">
        <Logo className="brand-logo" />
        <span className="brand-name">
          STEEL<span className="brand-name-accent">LABS</span>
        </span>
      </a>
      <nav className="site-nav">
        {t.nav.links.filter((link) => blogIsPublic || link.page !== 'blog').map((link) => (
          <a
            key={link.href}
            href={hrefFor(link.href, link.page)}
            className={isCurrent(link.page) ? 'nav-current' : undefined}
            aria-current={isCurrent(link.page) ? 'page' : undefined}
          >
            {link.label}
          </a>
        ))}
        <a className="nav-cta" href="mailto:info@steellabs.io">
          {t.nav.cta}
        </a>
        <a
          className="nav-linkedin"
          href="https://www.linkedin.com/company/steel-labs-ltd"
          target="_blank"
          rel="noreferrer noopener"
        >
          {t.nav.linkedin}
        </a>
        <LanguageSwitcher />
      </nav>
    </header>
  )
}
