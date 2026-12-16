import { useEffect, useState } from 'react'

export function useActiveSection() {
  const [active, setActive] = useState('home')
  useEffect(() => {
    const sections = [...document.querySelectorAll('main > section')]
    const header = document.querySelector('header')
    let observer
    const update = () => {
      const threshold = header.offsetHeight + 20
      const bottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2
      const current = sections.filter((s) => s.getBoundingClientRect().top <= threshold).at(-1)
      const atStory =
        location.hash === '#story' &&
        document.getElementById('story').getBoundingClientRect().top >= header.offsetHeight - 2
      setActive(bottom ? (atStory ? 'story' : 'visit') : (current?.id ?? 'home'))
    }
    const reset = () => {
      observer?.disconnect()
      observer = new IntersectionObserver(update, {
        rootMargin: '-' + header.offsetHeight + 'px 0px 0px',
      })
      sections.forEach((section) => observer.observe(section))
      update()
    }
    // A short final section can reach the document end before it reaches the header.
    const resize = new ResizeObserver(reset)
    resize.observe(document.body)
    window.addEventListener('hashchange', update)
    window.addEventListener('scroll', update, { passive: true })
    reset()
    return () => {
      resize.disconnect()
      observer?.disconnect()
      window.removeEventListener('hashchange', update)
      window.removeEventListener('scroll', update)
    }
  }, [])
  return active
}
