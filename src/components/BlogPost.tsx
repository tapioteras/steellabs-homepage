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

// A single post as a classic blog article: one centred text column with the
// site's own header, fonts and accent colour around it.

export default function BlogPost({ postId }: { postId: string }) {
  const { t, locale, route } = useLanguage()
  const post = postById(postId)
  const tr = post.i18n[locale]
  const url = absoluteUrl(route)

  const articleRef = useRef<HTMLElement>(null)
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

  // Reading progress follows the scroll position through the article.
  useEffect(() => {
    const update = () => {
      const el = articleRef.current
      if (!el) return
      const rect = el.getBoundingClientRect()
      const total = rect.height - window.innerHeight * 0.6
      const read = Math.min(1, Math.max(0, -rect.top / Math.max(total, 1)))
      setProgress(Math.round(read * 100))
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

  const backHref = relativeHref(route, blogIsPublic ? { page: 'blog', locale } : { page: 'home', locale })
  const photo = assetHref(route, post.authorImage)

  return (
    <>
      <div className="article-progress" aria-hidden="true">
        <span style={{ width: `${progress}%` }} />
      </div>

      <article
        ref={articleRef}
        className={editable ? 'article is-editing' : 'article'}
        onKeyDown={onKeyDown}
        onPaste={onPaste}
      >
        <header className="article-header" key={`h${version}`}>
          {/* while the blog is unlisted its index is empty, so go back home instead */}
          <a className="article-back" href={backHref}>
            {blogIsPublic ? t.blog.backToBlog : t.blog.backHome}
          </a>
          <p className="article-meta">
            <time dateTime={post.date}>{formatDate(post.date, locale)}</time>
            <span aria-hidden="true">·</span>
            {post.readingMinutes} min
          </p>
          <h1 className="article-title" ref={titleRef} contentEditable={editable} suppressContentEditableWarning>
            {tr.title}
          </h1>
          <p
            className="article-lede"
            ref={descRef}
            contentEditable={editable}
            suppressContentEditableWarning
          >
            {tr.description}
          </p>
          {editable && <p className="post-edit-hint">{et.hint}</p>}
          <div className="article-byline">
            <img src={photo} alt="" width={44} height={44} decoding="async" />
            <span>
              <span className="article-byline-name">{post.author}</span>
              <span className="article-byline-role">{post.authorRole}</span>
            </span>
          </div>
          <ShareButtons url={url} title={tr.title} id={post.id} />
        </header>

        <div
          className="article-body post-body"
          key={`b${version}`}
          ref={bodyRef}
          contentEditable={editable}
          suppressContentEditableWarning
          spellCheck={editable}
        >
          <PostBody blocks={tr.blocks} />
        </div>

        <footer className="article-footer">
          <div className="post-author">
            <span className="post-author-frame">
              <img
                className="post-author-photo"
                src={photo}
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

        {EDITABLE && (
          <div className="post-editbar">
            {status && <span className="post-editbar-status">{status}</span>}
            {editing ? (
              <>
                <button type="button" onClick={cancel}>{et.cancel}</button>
                <button type="button" className="is-primary" onClick={() => void save()}>{et.save}</button>
              </>
            ) : (
              <button type="button" onClick={() => { setStatus(''); setEditing(true) }}>{et.edit}</button>
            )}
          </div>
        )}
      </article>
    </>
  )
}
