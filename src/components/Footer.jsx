import { useLocale } from '../app/LocaleProvider'
import { contact } from '../data/localRepository'

export function Footer() {
  const { t } = useLocale()
  return (
    <footer>
      <div className="wrap">
        <strong className="site-signature">CRAFTED BY RVNGZD®</strong>
        <div>
          <a href={contact.instagram}>{t.footer.social}</a>
          <a href={contact.facebook}>{t.footer.facebook}</a>
        </div>
      </div>
    </footer>
  )
}
