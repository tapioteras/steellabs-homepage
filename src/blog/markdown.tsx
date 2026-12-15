// A small Markdown dialect for blog posts, kept deliberately simple so that
// text edited on the page (dev-mode editor) round-trips back to the file.
//
//   ---                                   front matter: slug, title, description
//   slug: my-post
//   title: …
//   description: …
//   ---
//
//   > Lede paragraph
//
//   ## Heading {#anchor}                  chapter; listed in the reader's index
//   ## Long heading {#anchor | Short}     … with a shorter label for the index
//
//   Paragraph with **bold**, *italic*, `code` and [links](https://…).
//
//   - list item
//
//   ::diagram Caption                     the architecture diagram
//   ::shot file.webp 1600x600 Caption     a screenshot under public/blog/
//
//   ::goals Title                         numbered goal cards
//   1. **Point.** Explanation
//
//   ::quote Punchline                     highlighted pull quote
//
//   TODO: note                            shown only in `npm run dev`
import { Fragment, type ReactNode } from 'react'

export type Block =
  | { type: 'lede'; text: string }
  | { type: 'h2'; id: string; label?: string; text: string }
  | { type: 'p'; text: string }
  | { type: 'ul'; items: string[] }
  | { type: 'diagram'; caption: string }
  | { type: 'shot'; file: string; w: number; h: number; caption: string }
  | { type: 'goals'; title: string; items: string[] }
  | { type: 'todo'; text: string }
  | { type: 'quote'; text: string }

export type PostDoc = {
  meta: Record<string, string>
  blocks: Block[]
}

export function parsePost(source: string): PostDoc {
  const meta: Record<string, string> = {}
  let body = source.replace(/\r\n/g, '\n')
  const fm = /^---\n([\s\S]*?)\n---\n/.exec(body)
  if (fm) {
    for (const line of fm[1].split('\n')) {
      const m = /^([a-z]+):\s*(.*)$/.exec(line)
      if (m) meta[m[1]] = m[2].trim()
    }
    body = body.slice(fm[0].length)
  }

  const blocks: Block[] = []
  for (const chunk of body.split(/\n\s*\n/)) {
    const lines = chunk.split('\n').map((l) => l.trim()).filter(Boolean)
    if (!lines.length) continue
    const first = lines[0]
    let m: RegExpExecArray | null
    if ((m = /^##\s+(.*?)\s*(?:\{#([\w-]+)(?:\s*\|\s*(.+?))?\})?$/.exec(first))) {
      blocks.push({ type: 'h2', text: m[1], id: m[2] ?? slugify(m[1]), label: m[3] })
      if (lines.length > 1) blocks.push({ type: 'p', text: lines.slice(1).join(' ') })
    } else if (first.startsWith('>')) {
      blocks.push({ type: 'lede', text: lines.map((l) => l.replace(/^>\s?/, '')).join(' ') })
    } else if (lines.every((l) => /^[-*]\s/.test(l))) {
      blocks.push({ type: 'ul', items: lines.map((l) => l.replace(/^[-*]\s+/, '')) })
    } else if ((m = /^::goals\s*(.*)$/.exec(first))) {
      const items: string[] = []
      for (const line of lines.slice(1)) {
        if (/^\d+[.)]\s/.test(line)) items.push(line.replace(/^\d+[.)]\s+/, ''))
        else if (items.length) items[items.length - 1] += ` ${line}`
      }
      blocks.push({ type: 'goals', title: m[1], items })
    } else if ((m = /^::quote\s*(.*)$/.exec(first))) {
      blocks.push({ type: 'quote', text: [m[1], ...lines.slice(1)].join(' ').trim() })
    } else if ((m = /^TODO:?\s*(.*)$/.exec(first))) {
      blocks.push({ type: 'todo', text: [m[1], ...lines.slice(1)].join(' ') })
    } else if ((m = /^::diagram\s*(.*)$/.exec(first))) {
      blocks.push({ type: 'diagram', caption: [m[1], ...lines.slice(1)].join(' ').trim() })
    } else if ((m = /^::shot\s+(\S+)\s+(\d+)x(\d+)\s*(.*)$/.exec(first))) {
      blocks.push({
        type: 'shot',
        file: m[1],
        w: Number(m[2]),
        h: Number(m[3]),
        caption: [m[4], ...lines.slice(1)].join(' ').trim(),
      })
    } else {
      blocks.push({ type: 'p', text: lines.join(' ') })
    }
  }
  return { meta, blocks }
}

export function slugify(text: string): string {
  return (
    text
      .toLowerCase()
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'luku'
  )
}

/** Directive line for a figure block, stored on the element in edit mode. */
export function figureSource(block: Block): string {
  if (block.type === 'diagram') return `::diagram ${block.caption}`
  if (block.type === 'shot') return `::shot ${block.file} ${block.w}x${block.h} ${block.caption}`
  return ''
}

const INLINE = /(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\([^)\s]+\)|\*[^*\s][^*]*\*)/g

export function renderInline(text: string): ReactNode {
  const parts = text.split(INLINE)
  return parts.map((part, i) => {
    if (i % 2 === 0) return <Fragment key={i}>{part}</Fragment>
    if (part.startsWith('**')) return <strong key={i}>{renderInline(part.slice(2, -2))}</strong>
    if (part.startsWith('`')) return <code key={i}>{part.slice(1, -1)}</code>
    if (part.startsWith('[')) {
      const m = /^\[([^\]]+)\]\(([^)\s]+)\)$/.exec(part)!
      const external = /^https?:/.test(m[2])
      return (
        <a key={i} href={m[2]} {...(external ? { target: '_blank', rel: 'noreferrer noopener' } : {})}>
          {renderInline(m[1])}
        </a>
      )
    }
    return <em key={i}>{renderInline(part.slice(1, -1))}</em>
  })
}

// ---------- page DOM -> Markdown (dev-mode editor) ----------

function inlineFrom(node: Node): string {
  let out = ''
  node.childNodes.forEach((child) => {
    if (child.nodeType === Node.TEXT_NODE) {
      out += (child.textContent ?? '').replace(/\s+/g, ' ')
      return
    }
    if (!(child instanceof HTMLElement)) return
    const inner = inlineFrom(child)
    const tag = child.tagName
    if (tag === 'BR') out += ' '
    else if (!inner.trim()) out += inner
    else if (tag === 'STRONG' || tag === 'B') out += `**${inner.trim()}**`
    else if (tag === 'EM' || tag === 'I') out += `*${inner.trim()}*`
    else if (tag === 'CODE') out += `\`${child.textContent}\``
    else if (tag === 'A') out += `[${inner.trim()}](${child.getAttribute('href')})`
    else out += inner
  })
  return out
}

const clean = (s: string) => s.replace(/\s+/g, ' ').trim()

/** Turns the edited post body back into Markdown. */
export function serializeBody(body: HTMLElement): string {
  const out: string[] = []
  const usedIds = new Set<string>()
  body.childNodes.forEach((node) => {
    if (node.nodeType === Node.TEXT_NODE) {
      const text = clean(node.textContent ?? '')
      if (text) out.push(text)
      return
    }
    if (!(node instanceof HTMLElement)) return
    const source = node.dataset.md
    if (source) {
      out.push(source)
      return
    }
    const tag = node.tagName
    if (node.dataset.block === 'goals') {
      const title = clean(inlineFrom(node.querySelector('.post-goals-title') ?? document.createElement('p')))
      const items = Array.from(node.querySelectorAll('li'))
        .map((li) => clean(inlineFrom(li.querySelector('.post-goal-text') ?? li)))
        .filter(Boolean)
      out.push([`::goals ${title}`, ...items.map((item, i) => `${i + 1}. ${item}`)].join('\n'))
    } else if (node.dataset.block === 'quote') {
      const text = clean(inlineFrom(node.querySelector('p') ?? node))
      if (text) out.push(`::quote ${text}`)
    } else if (node.dataset.block === 'todo') {
      const text = clean(inlineFrom(node)).replace(/^TODO:?\s*/, '')
      if (text) out.push(`TODO: ${text}`)
    } else if (tag === 'H2' || tag === 'H3') {
      const text = clean(inlineFrom(node))
      if (!text) return
      let id = node.id || slugify(text)
      while (usedIds.has(id)) id += '-2'
      usedIds.add(id)
      const label = node.dataset.label
      out.push(`## ${text} {#${id}${label ? ` | ${label}` : ''}}`)
    } else if (tag === 'UL' || tag === 'OL') {
      const items = Array.from(node.children)
        .map((li) => clean(inlineFrom(li)))
        .filter(Boolean)
      if (items.length) out.push(items.map((item) => `- ${item}`).join('\n'))
    } else if (node.classList.contains('post-lede') || tag === 'BLOCKQUOTE') {
      const text = clean(inlineFrom(node))
      if (text) out.push(`> ${text}`)
    } else {
      const text = clean(inlineFrom(node))
      if (text) out.push(text)
    }
  })
  return out.join('\n\n') + '\n'
}

export function serializePost(meta: Record<string, string>, body: string): string {
  const front = Object.entries(meta)
    .map(([k, v]) => `${k}: ${clean(v)}`)
    .join('\n')
  return `---\n${front}\n---\n\n${body}`
}
