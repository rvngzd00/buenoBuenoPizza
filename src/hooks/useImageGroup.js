import { useEffect, useRef, useState } from 'react'

// Browsers can preload an entire menu even with native image lazy loading.
// Start each group as it approaches, then allow native loading inside it.
export function useImageGroup(margin) {
  const ref = useRef(null)
  const [ready, setReady] = useState(!('IntersectionObserver' in window))
  useEffect(() => {
    if (ready) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setReady(true)
      },
      { rootMargin: margin },
    )
    observer.observe(ref.current)
    return () => observer.disconnect()
  }, [margin, ready])
  return [ref, ready]
}
