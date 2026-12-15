import { useLanguage } from '../i18n/LanguageContext'
import { blogIsPublic, listedPosts } from '../blog/posts'
import { relativeHref } from '../routes'
import PostCard from './PostCard'

/** Latest posts on the home page. */
export default function BlogTeaser() {
  const { t, locale, route } = useLanguage()
  if (!blogIsPublic) return null
  const latest = [...listedPosts].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 2)

  return (
    <section id="blogi" className="section">
      <div className="section-heading">
        <span className="section-eyebrow">{t.blog.eyebrow}</span>
        <h2>{t.blog.heading}</h2>
        <p className="section-intro">{t.blog.intro}</p>
      </div>
      <div className="posts-grid">
        {latest.map((post) => (
          <PostCard key={post.id} post={post} />
        ))}
      </div>
      <a className="section-more" href={relativeHref(route, { page: 'blog', locale })}>
        {t.blog.allPosts}
      </a>
    </section>
  )
}
