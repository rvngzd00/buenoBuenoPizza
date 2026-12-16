import { useLocale } from '../app/LocaleProvider'
import { contact } from '../data/localRepository'
import { Arrow } from './Arrow'

export function Footer() {
  const { t } = useLocale()
  return (
    <footer>
      <div className="wrap">
        <p>{t.footer.demo}</p>
        <div>
          <a href={contact.instagram}>
            {t.footer.social}
            <Arrow />
          </a>
          <a href={contact.facebook}>
            {t.footer.facebook}
            <Arrow />
          </a>
        </div>
      </div>
    </footer>
  )
}
