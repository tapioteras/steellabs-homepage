import { useLanguage } from '../i18n/LanguageContext'
import { formatDate, type Post } from '../blog/posts'
import { relativeHref } from '../routes'

/** A post in a list: the blog index and the home page teaser. */
export default function PostCard({ post }: { post: Post }) {
  const { t, locale, route } = useLanguage()
  const tr = post.i18n[locale]
  const href = relativeHref(route, { page: 'post', locale, postId: post.id })

  return (
    <a href={href} className="post-card">
      <span className="post-card-log">
        LOG-{String(post.number).padStart(3, '0')}
        <span className="post-card-date">
          {post.author} · {formatDate(post.date, locale)} · {post.readingMinutes} {t.blog.readingTime}
        </span>
      </span>
      <h3>{tr.title}</h3>
      <p>{tr.description}</p>
      <span className="post-card-tags">
        {post.tags.map((tag) => (
          <span key={tag}>{tag}</span>
        ))}
      </span>
      <span className="project-link">{t.blog.readMore}</span>
    </a>
  )
}
