import { useLanguage } from '../i18n/LanguageContext'
import type { ProjectImage } from '../i18n/content'
import pigBalance from '../assets/references/pig-balance.webp'
import recipes from '../assets/references/recipes.webp'
import workingHours from '../assets/references/working-hours.webp'

/** UTM tags so the target site's analytics sees the visit came from the references section of steellabs.io */
function withUtm(url: string, content: string, lang: string) {
  const u = new URL(url)
  u.searchParams.set('utm_source', 'steellabs.io')
  u.searchParams.set('utm_medium', 'referral')
  u.searchParams.set('utm_campaign', 'references')
  u.searchParams.set('utm_content', `${content}-${lang}`)
  return u.toString()
}

const IMAGES: Record<ProjectImage, string> = {
  'pig-balance': pigBalance,
  recipes,
  'working-hours': workingHours,
}

export default function Projects() {
  const { t, locale } = useLanguage()

  return (
    <section id="referenssit" className="section">
      <div className="section-heading">
        <span className="section-eyebrow">{t.projects.eyebrow}</span>
        <h2>{t.projects.heading}</h2>
        <p className="section-intro">{t.projects.intro}</p>
      </div>
      <div className="projects-grid">
        {t.projects.items.map((project) => (
          <a
            key={project.url}
            href={withUtm(project.url, project.image, locale)}
            target="_blank"
            rel="noreferrer noopener"
            className="project-card"
          >
            <span className="project-shot">
              <img
                src={IMAGES[project.image]}
                alt={project.imageAlt}
                width={1200}
                height={750}
                loading="lazy"
                decoding="async"
              />
            </span>
            <span className="project-badge">{t.projects.badge}</span>
            <h3>{project.name}</h3>
            <p>{project.description}</p>
            <span className="project-link">{t.projects.linkLabel}</span>
          </a>
        ))}
      </div>
    </section>
  )
}
