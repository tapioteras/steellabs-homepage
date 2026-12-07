// Blog posts. Each post has a Finnish and an English version; the text lives
// in Markdown files under src/blog/content/ (see src/blog/markdown.tsx for the
// format). In `npm run dev` the text can also be edited directly on the page.
import type { Locale } from '../i18n/content'
import { parsePost, type Block } from './markdown'
import energyFi from './content/energy-monitoring.fi.md?raw'
import energyEn from './content/energy-monitoring.en.md?raw'

export type PostSection = { id: string; label: string }

export type PostTranslation = {
  slug: string
  title: string
  description: string
  /** Chapters, shown in the reader's index column (the body's ## headings). */
  sections: PostSection[]
  blocks: Block[]
  /** Source file under src/blog/content/, written by the dev-mode editor */
  file: string
}

export type Post = {
  id: string
  /** Running number of the post */
  number: number
  date: string // YYYY-MM-DD
  readingMinutes: number
  /** Blog posts are personal: written by a named person, published by Steel Labs */
  author: string
  /** Author's job title, shown under the post */
  authorRole: string
  /** Square author photo under public/ */
  authorImage: string
  tags: string[]
  /** Share image under public/, 1200x630 */
  image: Record<Locale, string>
  i18n: Record<Locale, PostTranslation>
}

function translation(source: string, file: string): PostTranslation {
  const { meta, blocks } = parsePost(source)
  if (!meta.slug || !meta.title) throw new Error(`${file}: front matter needs slug and title`)
  const sections: PostSection[] = []
  for (const block of blocks) {
    if (block.type === 'h2') sections.push({ id: block.id, label: block.label ?? block.text })
  }
  return { slug: meta.slug, title: meta.title, description: meta.description ?? '', sections, blocks, file }
}

export const posts: Post[] = [
  {
    id: 'energy-monitoring',
    number: 1,
    date: '2026-12-04',
    readingMinutes: 10,
    author: 'Tapio Teräs',
    authorRole: 'Founder, Lead Full-Stack Developer',
    authorImage: 'blog/tapio-teras.webp',
    tags: ['Claude Code', 'Home Assistant', 'InfluxDB', 'Grafana', 'Tuya', 'Linux'],
    image: {
      fi: 'blog/energiaseuranta-fi.png',
      en: 'blog/energiaseuranta-en.png',
    },
    i18n: {
      fi: translation(energyFi, 'energy-monitoring.fi.md'),
      en: translation(energyEn, 'energy-monitoring.en.md'),
    },
  },
]

export function postById(id: string): Post {
  const post = posts.find((p) => p.id === id)
  if (!post) throw new Error(`Unknown post: ${id}`)
  return post
}

export function formatDate(date: string, locale: Locale): string {
  const [y, m, d] = date.split('-').map(Number)
  if (locale === 'fi') return `${d}.${m}.${y}`
  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ]
  return `${months[m - 1]} ${d}, ${y}`
}
