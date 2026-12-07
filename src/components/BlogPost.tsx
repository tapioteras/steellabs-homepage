import { useEffect, useRef, useState, type ClipboardEvent, type KeyboardEvent } from 'react'
import { useLanguage } from '../i18n/LanguageContext'
import { blogIsPublic, formatDate, postById } from '../blog/posts'
import { serializeBody, serializePost } from '../blog/markdown'
import PostBody from '../blog/PostBody'
import { absoluteUrl, assetHref, relativeHref } from '../routes'
import { trackReadProgress } from '../analytics'
import ShareButtons from './ShareButtons'

/** The on-page editor exists only in `npm run dev`; it is compiled out of the build. */
const EDITABLE = import.meta.env.DEV

const EDIT_TEXT = {
  fi: { edit: 'Muokkaa', save: 'Tallenna', cancel: 'Peruuta', saving: 'Tallennetaan…', saved: 'Tallennettu', failed: 'Tallennus epäonnistui', description: 'Kuvaus (hakukoneet ja linkkien esikatselu)', hint: 'Ctrl+S tallentaa, Esc peruuttaa, Ctrl+B lihavoi. Kuvatekstit muokataan Markdown-tiedostossa.' },
  en: { edit: 'Edit', save: 'Save', cancel: 'Cancel', saving: 'Saving…', saved: 'Saved', failed: 'Saving failed', description: 'Description (search engines and link previews)', hint: 'Ctrl+S saves, Esc cancels, Ctrl+B bolds. Figure captions are edited in the Markdown file.' },
}

// A single post, laid out like an old-school sci-fi data log reader: a
// bevelled steel console with a title bar, a chapter index on the left, the
// text on a "screen", and a status bar that shows how far you've read.

export default function BlogPost({ postId }: { postId: string }) {
  const { t, locale, route } = useLanguage()
  const post = postById(postId)
  const tr = post.i18n[locale]
  const url = absoluteUrl(route)

  const screenRef = useRef<HTMLDivElement>(null)
  const [progress, setProgress] = useState(0)
  const sentMilestones = useRef(new Set<number>())

  // Reading depth for analytics: 25/50/75/100 %, each once per page view.
  useEffect(() => {
    for (const milestone of [25, 50, 75, 100]) {
      if (progress >= milestone && !sentMilestones.current.has(milestone)) {
        sentMilestones.current.add(milestone)
        trackReadProgress(post.id, milestone)
      }
    }
  }, [progress, post.id])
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

  // ---- dev-mode editor: edit the text in place, save it back to Markdown ----
  const et = EDIT_TEXT[locale]
  const [editing, setEditing] = useState(false)
  const [status, setStatus] = useState('')
  // bumping the key remounts the text, discarding the browser's edits
  const [version, setVersion] = useState(0)
  const titleRef = useRef<HTMLHeadingElement>(null)
  const descRef = useRef<HTMLParagraphElement>(null)
  const bodyRef = useRef<HTMLDivElement>(null)

  const cancel = () => {
    setEditing(false)
    setVersion((v) => v + 1)
    setStatus('')
  }

  const save = async () => {
    if (!bodyRef.current || !titleRef.current) return
    const markdown = serializePost(
      {
        slug: tr.slug,
        title: titleRef.current.innerText,
        description: descRef.current?.innerText ?? tr.description,
        ...(tr.summary !== tr.description ? { summary: tr.summary } : {}),
      },
      serializeBody(bodyRef.current),
    )
    setStatus(et.saving)
    try {
      const res = await fetch('/__blog/save', {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-blog-editor': '1' },
        body: JSON.stringify({ file: tr.file, content: markdown }),
      })
      if (!res.ok) throw new Error(await res.text())
      setStatus(et.saved)
      setEditing(false)
      setVersion((v) => v + 1)
    } catch (err) {
      setStatus(`${et.failed}: ${err instanceof Error ? err.message : err}`)
    }
  }

  const onKeyDown = (e: KeyboardEvent) => {
    if (!editing) return
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
      e.preventDefault()
      void save()
    } else if (e.key === 'Escape') {
      cancel()
    }
  }

  // paste as plain text, so no foreign markup ends up in the Markdown
  const onPaste = (e: ClipboardEvent) => {
    if (!editing) return
    e.preventDefault()
    document.execCommand('insertText', false, e.clipboardData.getData('text/plain'))
  }

  const editable = EDITABLE && editing

  return (
    <article className={editable ? 'reader is-editing' : 'reader'} onKeyDown={onKeyDown} onPaste={onPaste}>
      <div className="reader-frame">
        <div className="reader-titlebar">
          <span className="reader-led" aria-hidden="true" />
          {EDITABLE && (
            <span className="reader-edit">
              {status && <span className="reader-edit-status">{status}</span>}
              {editing ? (
                <>
                  <button type="button" onClick={cancel}>{et.cancel}</button>
                  <button type="button" className="is-primary" onClick={() => void save()}>{et.save}</button>
                </>
              ) : (
                <button type="button" onClick={() => { setStatus(''); setEditing(true) }}>{et.edit}</button>
              )}
            </span>
          )}
          {/* while the blog is unlisted its index is empty, so go back home instead */}
          <a
            className="reader-back"
            href={relativeHref(route, blogIsPublic ? { page: 'blog', locale } : { page: 'home', locale })}
          >
            {blogIsPublic ? t.blog.backToBlog : t.blog.backHome}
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
            <header className="post-header" key={`h${version}`}>
              <span className="section-eyebrow">
                {post.author} · {formatDate(post.date, locale)}
              </span>
              <h1 className="post-title" ref={titleRef} contentEditable={editable} suppressContentEditableWarning>
                {tr.title}
              </h1>
              {editable && (
                <label className="post-desc-edit">
                  <span>{et.description}</span>
                  <p ref={descRef} contentEditable suppressContentEditableWarning>
                    {tr.description}
                  </p>
                  <span className="post-edit-hint">{et.hint}</span>
                </label>
              )}
              <ShareButtons url={url} title={tr.title} id={post.id} />
            </header>

            <div
              className="post-body"
              key={`b${version}`}
              ref={bodyRef}
              contentEditable={editable}
              suppressContentEditableWarning
              spellCheck={editable}
            >
              <PostBody blocks={tr.blocks} />
            </div>

            <footer className="post-end">
              <div className="post-author">
                <span className="post-author-frame">
                <img
                  className="post-author-photo"
                  src={assetHref(route, post.authorImage)}
                  alt={post.author}
                  width={96}
                  height={96}
                  loading="lazy"
                  decoding="async"
                />
                </span>
                <div>
                  <p className="post-author-name">{post.author}</p>
                  <p className="post-author-role">{post.authorRole}</p>
                </div>
              </div>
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

        <div className="reader-status" aria-hidden={!editable}>
          <span>{t.blog.progress} %</span>
          {editable && (
            <span className="reader-edit">
              {status && <span className="reader-edit-status">{status}</span>}
              <button type="button" onClick={cancel}>{et.cancel}</button>
              <button type="button" className="is-primary" onClick={() => void save()}>{et.save}</button>
            </span>
          )}
          <span className="reader-progress">
            <span className="reader-progress-fill" style={{ width: `${progress}%` }} />
          </span>
          <span className="reader-progress-value">
            {String(progress).padStart(3, ' ')}
          </span>
        </div>
      </div>
    </article>
  )
}
