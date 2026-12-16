import { useLayoutEffect, useReducer, useRef } from 'react'
import { flushSync } from 'react-dom'
import { features } from '../data/localRepository'
import { initialSelection, selection } from './selection'

const ids = features.map((item) => item.id)

export function useProductTransition() {
  const [state, dispatch] = useReducer(selection, ids, initialSelection)
  const { current, target, request, failed } = state
  const layer = useRef(null)
  const pending = useRef(null)
  const shadow = useRef(null)
  const step = (direction) => dispatch({ type: 'step', direction })

  // Only a new intent starts an exchange. A midpoint commit must not cancel its entrance.
  useLayoutEffect(() => {
    const image = pending.current
    if (!image) return
    const media = matchMedia('(prefers-reduced-motion: reduce)')
    let stale = false
    let timeline
    let context
    let decoded = false
    let broken = false
    let committed = false
    const commit = () => {
      if (stale || committed) return
      committed = true
      flushSync(() => dispatch({ type: 'commit', request, failed: broken }))
    }
    const stop = () => {
      timeline?.kill()
      context?.revert()
    }
    const reduce = () => {
      if (media.matches) {
        stop()
        if (decoded) commit()
      }
    }
    async function exchange() {
      const motion = media.matches ? null : import('gsap').catch(() => null)
      try {
        await image.decode()
      } catch {
        broken = true
      }
      if (stale) return
      decoded = true
      if (media.matches || !motion) return commit()
      const module = await motion
      if (stale || committed) return
      if (!module || media.matches) return commit()
      const { gsap } = module
      context = gsap.context(() => {
        timeline = gsap
          .timeline()
          .to(
            layer.current,
            { duration: 0.18, opacity: 0, scale: 0.97, x: -12, rotation: -2, ease: 'power2.in' },
            0,
          )
          .to(shadow.current, { duration: 0.18, opacity: 0.32 }, 0)
          .call(commit, [], 0.18)
          .set(layer.current, { x: 12, rotation: 2 }, 0.18)
          .to(
            layer.current,
            { duration: 0.3, opacity: 1, scale: 1, x: 0, rotation: 0, ease: 'power2.out' },
            0.18,
          )
          .to(shadow.current, { duration: 0.3, opacity: 1 }, 0.18)
      }, layer)
    }
    media.addEventListener('change', reduce)
    exchange()
    return () => {
      stale = true
      media.removeEventListener('change', reduce)
      stop()
    }
  }, [request])

  return {
    item: features.find((item) => item.id === current),
    next: target === current ? null : features.find((item) => item.id === target),
    index: ids.indexOf(current),
    total: ids.length,
    failed,
    layer,
    pending,
    shadow,
    step,
    onError: () => dispatch({ type: 'error', id: current }),
  }
}
