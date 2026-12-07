import { useLanguage } from '../i18n/LanguageContext'
import { listedPosts } from '../blog/posts'
import PostCard from './PostCard'

export default function BlogIndex() {
  const { t } = useLanguage()
  const sorted = [...listedPosts].sort((a, b) => b.date.localeCompare(a.date))

  return (
    <section className="section blog-index">
      <div className="section-heading">
        <span className="section-eyebrow">{t.blog.eyebrow}</span>
        <h1 className="blog-index-title">{t.blog.heading}</h1>
        <p className="section-intro">{t.blog.intro}</p>
      </div>
      <div className="posts-grid">
        {sorted.map((post) => (
          <PostCard key={post.id} post={post} />
        ))}
      </div>
    </section>
  )
}
