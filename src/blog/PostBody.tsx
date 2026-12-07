import { memo } from 'react'
import ArchitectureDiagram from './ArchitectureDiagram'
import { figureSource, renderInline, type Block } from './markdown'
import { useLanguage } from '../i18n/LanguageContext'
import { assetHref } from '../routes'

// Renders a post's Markdown blocks. Figures carry their source line in
// data-md and are not editable, so the dev-mode editor can write them back
// unchanged. Memoized: while editing, the DOM belongs to the browser and
// React must not re-render it.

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
              <figure key={i} className="post-figure post-shot" data-md={figureSource(block)} contentEditable={false}>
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
