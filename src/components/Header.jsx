import { useEffect, useRef, useState } from 'react'
import { useLocale } from '../app/LocaleProvider'
import { contact } from '../data/localRepository'
import { useActiveSection } from '../hooks/useActiveSection'
import { Icon, OvenMark } from './Icon'

export function Header() {
  const { locale, choose, t } = useLocale()
  const active = useActiveSection()
  const [open, setOpen] = useState(false)
  const toggle = useRef(null)
  const panel = useRef(null)
  useEffect(() => {
    if (!open) return
    document.body.classList.add('nav-open')
    panel.current.querySelector('a').focus({ preventScroll: true })
    const closeOutside = (e) => {
      if (!panel.current.contains(e.target) && !toggle.current.contains(e.target)) setOpen(false)
    }
    const escape = (e) => {
      if (e.key === 'Escape') {
        setOpen(false)
        toggle.current.focus()
      }
    }
    const desktop = matchMedia('(min-width: 900px)')
    const collapse = () => setOpen(false)
    desktop.addEventListener('change', collapse)
    document.addEventListener('pointerdown', closeOutside)
    document.addEventListener('focusin', closeOutside)
    document.addEventListener('keydown', escape)
    return () => {
      document.body.classList.remove('nav-open')
      desktop.removeEventListener('change', collapse)
      document.removeEventListener('pointerdown', closeOutside)
      document.removeEventListener('focusin', closeOutside)
      document.removeEventListener('keydown', escape)
    }
  }, [open])

  const [first, second, category] = contact.name.split(' ')
  return (
    <>
      <a className="skip" href="#content">
        {t.ui.skip}
      </a>
      <header>
        <div className="wrap bar">
          <a href="#home" className="wordmark">
            <OvenMark />
            <span>
              {first} {second}
              <small>{category}</small>
            </span>
            <span className="sr"> · {t.ui.home}</span>
          </a>
          <div className="actions">
            <div className="languages" role="group" aria-label={t.nav.language}>
              {['lv', 'en', 'ru'].map((lang) => (
                <button
                  key={lang}
                  lang={lang}
                  aria-pressed={lang === locale}
                  onClick={() => choose(lang)}
                >
                  {lang.toUpperCase()}
                </button>
              ))}
            </div>
            <a className="button top-call" href={'tel:' + contact.phone}>
              <Icon name="phone" />
              {t.nav.call}
            </a>
            <button
              ref={toggle}
              className="toggle"
              aria-expanded={open}
              aria-controls="sections"
              onClick={() => setOpen(!open)}
            >
              {open ? t.ui.close : t.ui.open}
              <i aria-hidden="true" />
            </button>
          </div>
          <nav id="sections" ref={panel} data-open={open} aria-label={t.ui.nav}>
            {['menu', 'pasta', 'story', 'visit'].map((id) => (
              <a
                key={id}
                href={'#' + id}
                aria-current={active === id ? 'location' : undefined}
                onClick={() => setOpen(false)}
              >
                {id === 'pasta' ? t.menu.pasta : t.nav[id]}
              </a>
            ))}
            <a className="mobile-call" href={'tel:' + contact.phone} onClick={() => setOpen(false)}>
              {t.nav.call} · {contact.phoneDisplay}
              <Icon name="phone" />
            </a>
          </nav>
        </div>
      </header>
    </>
  )
}
