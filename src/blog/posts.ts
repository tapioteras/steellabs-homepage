// Blog posts. Each post has a Finnish and an English version; the body is a
// React component (src/blog/*.tsx) so it can contain figures like diagrams.
import type { ComponentType } from 'react'
import type { Locale } from '../i18n/content'
import { EnergyPostEn, EnergyPostFi, energySections } from './EnergyPost'

export type PostSection = { id: string; label: string }

export type PostTranslation = {
  slug: string
  title: string
  description: string
  /** Chapters, shown in the reader's index column; ids match <h2 id> in the body. */
  sections: PostSection[]
  Body: ComponentType
}

export type Post = {
  id: string
  /** Running number shown as the log id, e.g. LOG-001 */
  number: number
  date: string // YYYY-MM-DD
  readingMinutes: number
  /** Blog posts are personal: written by a named person, published by Steel Labs */
  author: string
  tags: string[]
  /** Share image under public/, 1200x630 */
  image: Record<Locale, string>
  i18n: Record<Locale, PostTranslation>
}

export const posts: Post[] = [
  {
    id: 'energy-monitoring',
    number: 1,
    date: '2026-12-04',
    readingMinutes: 10,
    author: 'Tapio Teräs',
    tags: ['Claude Code', 'Home Assistant', 'InfluxDB', 'Grafana', 'Tuya', 'Linux'],
    image: {
      fi: 'blog/energiaseuranta-fi.png',
      en: 'blog/energiaseuranta-en.png',
    },
    i18n: {
      fi: {
        slug: 'vanha-mac-energiaseuranta',
        title: 'Vanha Mac kaapin perältä: oma energia- ja verkkoseuranta tekoälyn kanssa',
        description:
          'Kaapista löytynyt Intel-Mac muuttui kotipalvelimeksi, joka seuraa sähkönkulutusta ja nettikatkoja. Rakensin kaiken Clauden avulla kirjoittamatta itse riviäkään koodia.',
        sections: energySections.fi,
        Body: EnergyPostFi,
      },
      en: {
        slug: 'old-mac-home-energy-monitoring',
        title: 'An old Mac from the back of the closet: home energy and network monitoring with AI',
        description:
          'How a forgotten Intel Mac became a home server that tracks electricity use and internet outages – built entirely by prompting Claude.',
        sections: energySections.en,
        Body: EnergyPostEn,
      },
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
