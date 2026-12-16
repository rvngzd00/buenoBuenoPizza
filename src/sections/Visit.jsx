import { useLocale } from '../app/LocaleProvider'
import { contact } from '../data/localRepository'
import { Arrow } from '../components/Arrow'

export function Visit() {
  const { t } = useLocale()
  const tel = 'tel:' + contact.phone
  return (
    <section id="visit" className="wrap section pair" aria-labelledby="visit-title" tabIndex="-1">
      <div>
        <p className="label">{t.ui.place}</p>
        <h2 id="visit-title">{t.visit.heading}</h2>
        <address>
          {contact.address}
          <br />
          <a href={tel}>{contact.phoneDisplay}</a>
        </address>
        <div className="links">
          <a className="button primary" href={contact.directions}>
            {t.visit.directions}
            <Arrow />
          </a>
          <a className="button" href={tel}>
            {t.nav.call}
            <Arrow />
          </a>
        </div>
      </div>
      <div>
        <h3 className="label">{t.visit.hours}</h3>
        <dl>
          {contact.days.map((hours, i) => (
            <div key={i}>
              <dt>{t.days[i]}</dt>
              <dd>
                {hours ?? (
                  <a href={tel} aria-label={t.visit.uncertain + ' · ' + t.ui.confirm}>
                    {t.ui.confirm}
                  </a>
                )}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
