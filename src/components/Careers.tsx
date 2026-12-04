import { useLanguage } from '../i18n/LanguageContext'

export default function Careers() {
  const { t } = useLanguage()

  return (
    <section id="ura" className="section">
      <div className="careers-panel">
        <div>
          <span className="section-eyebrow">{t.careers.eyebrow}</span>
          <h2>{t.careers.heading}</h2>
          <p className="section-intro">{t.careers.text}</p>
        </div>
        <div className="careers-side">
          <span className="careers-status">
            <span className="careers-led" aria-hidden="true" />
            {t.careers.status}
          </span>
          <a
            className="btn btn-ghost"
            href="https://www.linkedin.com/company/steel-labs-ltd"
            target="_blank"
            rel="noreferrer noopener"
          >
            {t.careers.follow}
          </a>
        </div>
      </div>
    </section>
  )
}
