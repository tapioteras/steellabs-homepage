import { useEffect, useRef, useState } from 'react'
import { useLanguage } from '../i18n/LanguageContext'
import { formatDate, postById } from '../blog/posts'
import { absoluteUrl, relativeHref } from '../routes'
import ShareButtons from './ShareButtons'

// A single post, laid out like an old-school sci-fi data log reader: a
// bevelled steel console with a title bar, a chapter index on the left, the
// text on a "screen", and a status bar that shows how far you've read.

export default function BlogPost({ postId }: { postId: string }) {
  const { t, locale, route } = useLanguage()
  const post = postById(postId)
  const tr = post.i18n[locale]
  const logId = `LOG-${String(post.number).padStart(3, '0')}`
  const url = absoluteUrl(route)

  const screenRef = useRef<HTMLDivElement>(null)
  const [progress, setProgress] = useState(0)
  const [active, setActive] = useState(tr.sections[0]?.id ?? '')

  // Reading progress and the current chapter follow the scroll position.
  useEffect(() => {
    const update = () => {
      const el = screenRef.current
      if (!el) return
      const rect = el.getBoundingClientRect()
      const total = rect.height - window.innerHeight * 0.6
      const read = Math.min(1, Math.max(0, -rect.top / Math.max(total, 1)))
      setProgress(Math.round(read * 100))

      let current = tr.sections[0]?.id ?? ''
      for (const section of tr.sections) {
        const heading = document.getElementById(section.id)
        if (heading && heading.getBoundingClientRect().top < window.innerHeight * 0.35) {
          current = section.id
        }
      }
      setActive(current)
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [tr])

  const Body = tr.Body

  return (
    <article className="reader">
      <div className="reader-frame">
        <div className="reader-titlebar">
          <span className="reader-led" aria-hidden="true" />
          <span className="reader-logid">{logId}</span>
          <span className="reader-titlebar-sep" aria-hidden="true">//</span>
          <span className="reader-titlebar-label">{t.blog.eyebrow.replace('// ', '')}</span>
          <a className="reader-back" href={relativeHref(route, { page: 'blog', locale })}>
            {t.blog.backToBlog}
          </a>
        </div>

        <div className="reader-body">
          <aside className="reader-index" aria-label={t.blog.index}>
            <div className="reader-index-inner">
              <span className="reader-index-heading">{t.blog.index}</span>
              <ol>
                {tr.sections.map((section, i) => (
                  <li key={section.id}>
                    <a
                      href={`#${section.id}`}
                      className={section.id === active ? 'is-active' : undefined}
                    >
                      <span className="reader-index-num">{String(i + 1).padStart(2, '0')}</span>
                      {section.label}
                    </a>
                  </li>
                ))}
              </ol>
              <dl className="reader-meta">
                <dt>{t.blog.author}</dt>
                <dd>{post.author}</dd>
                <dt>{t.blog.published}</dt>
                <dd>
                  <time dateTime={post.date}>{formatDate(post.date, locale)}</time>
                </dd>
                <dt>{t.blog.length}</dt>
                <dd>{post.readingMinutes} min</dd>
              </dl>
              <span className="post-card-tags">
                {post.tags.map((tag) => (
                  <span key={tag}>{tag}</span>
                ))}
              </span>
            </div>
          </aside>

          <div className="reader-screen" ref={screenRef}>
            <header className="post-header">
              <span className="section-eyebrow">
                {logId} · {post.author} · {formatDate(post.date, locale)}
              </span>
              <h1 className="post-title">{tr.title}</h1>
              <ShareButtons url={url} title={tr.title} id={post.id} />
            </header>

            <div className="post-body">
              <Body />
            </div>

            <footer className="post-end">
              <span className="post-end-mark">{t.blog.endOfLog}</span>
              <ShareButtons url={url} title={tr.title} id={post.id} />
              <div className="post-cta">
                <h2>{t.blog.ctaHeading}</h2>
                <p>{t.blog.ctaText}</p>
                <a className="btn btn-primary" href="mailto:info@steellabs.io">
                  info@steellabs.io
                </a>
              </div>
            </footer>
          </div>
        </div>

        <div className="reader-status" aria-hidden="true">
          <span>{logId}</span>
          <span className="reader-progress">
            <span className="reader-progress-fill" style={{ width: `${progress}%` }} />
          </span>
          <span className="reader-progress-value">
            {t.blog.progress} {String(progress).padStart(3, ' ')}%
          </span>
        </div>
      </div>
    </article>
  )
}
