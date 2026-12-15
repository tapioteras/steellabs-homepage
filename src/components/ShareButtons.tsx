import { useEffect, useState } from 'react'
import { useLanguage } from '../i18n/LanguageContext'
import { shareUrl, trackShare } from '../analytics'

/**
 * Share links for a page. `url` is the page's absolute canonical URL, so a
 * shared link always opens the post itself (with its own preview card).
 */
export default function ShareButtons({ url, title, id }: { url: string; title: string; id: string }) {
  const { t } = useLanguage()
  const [canShare, setCanShare] = useState(false)
  const [copied, setCopied] = useState(false)

  // Rendered after hydration only: the prerendered HTML can't know the browser.
  useEffect(() => {
    setCanShare(typeof navigator.share === 'function')
  }, [])

  const copy = async () => {
    trackShare('copy', id)
    const link = shareUrl(url, 'copy_link', 'share', id)
    try {
      await navigator.clipboard.writeText(link)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2200)
    } catch {
      window.prompt(t.share.copyPrompt, link)
    }
  }

  const nativeShare = async () => {
    trackShare('native', id)
    try {
      await navigator.share({ title, url: shareUrl(url, 'native_share', 'share', id) })
    } catch {
      // dismissed by the user
    }
  }

  const whatsappUrl = shareUrl(url, 'whatsapp', 'social', id)
  const linkedinUrl = encodeURIComponent(shareUrl(url, 'linkedin', 'social', id))

  return (
    <div className="share" role="group" aria-label={t.share.label}>
      <span className="share-label">{t.share.label}</span>
      {canShare && (
        <button type="button" className="share-btn" onClick={nativeShare}>
          {t.share.native}
        </button>
      )}
      <a
        className="share-btn"
        href={`https://wa.me/?text=${encodeURIComponent(`${title} ${whatsappUrl}`)}`}
        target="_blank"
        rel="noreferrer noopener"
        onClick={() => trackShare('whatsapp', id)}
      >
        WhatsApp
      </a>
      <a
        className="share-btn"
        href={`https://www.linkedin.com/sharing/share-offsite/?url=${linkedinUrl}`}
        target="_blank"
        rel="noreferrer noopener"
        onClick={() => trackShare('linkedin', id)}
      >
        LinkedIn
      </a>
      <button type="button" className="share-btn" onClick={copy} aria-live="polite">
        {copied ? `✓ ${t.share.copied}` : t.share.copy}
      </button>
    </div>
  )
}
