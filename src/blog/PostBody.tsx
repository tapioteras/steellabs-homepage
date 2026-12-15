import { memo } from 'react'
import ArchitectureDiagram from './ArchitectureDiagram'
import { figureSource, renderInline, type Block } from './markdown'
import { useLanguage } from '../i18n/LanguageContext'
import { assetHref } from '../routes'

// Renders a post's Markdown blocks. Figures carry their source line in
// data-md and are not editable, so the dev-mode editor can write them back
// unchanged. Memoized: while editing, the DOM belongs to the browser and
// React must not re-render it.

// Icons for goal cards, in order (energy, connection, sport, chart…)
const GOAL_ICONS = [
  <path key="0" d="M13 2 4 14h7l-1 8 9-12h-7z" />,
  <path key="1" d="M2 9a15 15 0 0 1 20 0M5 12.5a10 10 0 0 1 14 0M8.5 16a5 5 0 0 1 7 0M12 19.5h.01" />,
  <g key="2">
    <circle cx="6" cy="16" r="4" />
    <circle cx="18" cy="16" r="4" />
    <path d="M6 16l4-8h6l2 8M10 8 8 5H6M14 5h3" />
  </g>,
  <path key="3" d="M4 20V10M10 20V4M16 20v-7M22 20H2" />,
]

function PostBody({ blocks }: { blocks: Block[] }) {
  const { locale, route } = useLanguage()

  return (
    <>
      {blocks.map((block, i) => {
        switch (block.type) {
          case 'lede':
            return (
              <p key={i} className="post-lede">
                {renderInline(block.text)}
              </p>
            )
          case 'h2':
            return (
              <h2 key={i} id={block.id} data-label={block.label}>
                {renderInline(block.text)}
              </h2>
            )
          case 'p':
            return <p key={i}>{renderInline(block.text)}</p>
          case 'goals':
            return (
              <section key={i} className="post-goals" data-block="goals">
                <p className="post-goals-title">{renderInline(block.title)}</p>
                <ol>
                  {block.items.map((item, j) => (
                    <li key={j}>
                      <span className="post-goal-head" contentEditable={false} aria-hidden="true">
                        <span className="post-goal-num">{String(j + 1).padStart(2, '0')}</span>
                        <svg viewBox="0 0 24 24" className="post-goal-icon">
                          {GOAL_ICONS[j % GOAL_ICONS.length]}
                        </svg>
                      </span>
                      <span className="post-goal-text">{renderInline(item)}</span>
                    </li>
                  ))}
                </ol>
              </section>
            )
          case 'quote':
            return (
              <blockquote key={i} className="post-quote" data-block="quote">
                <p>{renderInline(block.text)}</p>
              </blockquote>
            )
          case 'todo':
            // notes to self: visible while writing, never on the published site
            return import.meta.env.DEV ? (
              <p key={i} className="post-todo" data-block="todo">
                TODO: {renderInline(block.text)}
              </p>
            ) : null
          case 'ul':
            return (
              <ul key={i}>
                {block.items.map((item, j) => (
                  <li key={j}>{renderInline(item)}</li>
                ))}
              </ul>
            )
          case 'diagram':
            return (
              <figure key={i} className="post-figure" data-md={figureSource(block)} contentEditable={false}>
                <div className="post-figure-scroll">
                  <ArchitectureDiagram locale={locale} />
                </div>
                <figcaption>
                  {renderInline(block.caption)}{' '}
                  <a
                    href={assetHref(route, `blog/energiaseuranta-arkkitehtuuri-${locale}.png`)}
                    target="_blank"
                    rel="noopener"
                  >
                    {locale === 'fi' ? 'Avaa kuva täysikokoisena ↗' : 'Open full-size image ↗'}
                  </a>
                </figcaption>
              </figure>
            )
          case 'shot':
            return (
              <figure key={i} className={`post-figure post-shot${block.h > block.w * 0.75 ? ' is-photo' : ''}`} data-md={figureSource(block)} contentEditable={false}>
                <img
                  src={assetHref(route, `blog/${block.file}`)}
                  alt={block.caption}
                  width={block.w}
                  height={block.h}
                  loading="lazy"
                  decoding="async"
                />
                <figcaption>{renderInline(block.caption)}</figcaption>
              </figure>
            )
        }
      })}
    </>
  )
}

export default memo(PostBody)
