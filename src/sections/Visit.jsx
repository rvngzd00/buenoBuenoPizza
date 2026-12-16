import { useState } from 'react'
import { useLocale } from '../app/LocaleProvider'
import { contact } from '../data/localRepository'
import { Icon } from '../components/Icon'

export function Visit() {
  const { t } = useLocale()
  const [message, setMessage] = useState('')
  async function copyAddress() {
    try {
      await navigator.clipboard.writeText(contact.address)
      setMessage('copied')
    } catch {
      setMessage('manual')
    }
  }
  const tel = 'tel:' + contact.phone
  return (
    <section id="visit" className="visit" aria-labelledby="visit-title" tabIndex="-1">
      <div className="wrap section pair">
        <div>
          <Icon name="pin" />
          <h2 id="visit-title">{t.visit.heading}</h2>
          <address>
            <span>{contact.address}</span>
            <br />
            <a href={tel}>{contact.phoneDisplay}</a>
          </address>
          <button className="copy" onClick={copyAddress}>
            <Icon name={message === 'copied' ? 'check' : 'copy'} />
            <span role="status">{t.ui[message || 'copyAddress']}</span>
          </button>
          <div className="links">
            <a className="button primary" href={contact.directions}>
              {t.visit.directions}
              <Icon name="pin" />
            </a>
            <a className="button" href={tel}>
              {t.nav.call}
              <Icon name="phone" />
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
      </div>
    </section>
  )
}
