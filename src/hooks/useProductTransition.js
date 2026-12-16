import { useLayoutEffect, useReducer, useRef } from 'react'
import { flushSync } from 'react-dom'
import { features } from '../data/localRepository'
import { initialSelection, selection } from './selection'

export function useProductTransition(dishes = features) {
  const [state, dispatch] = useReducer(selection, dishes, (list) =>
    initialSelection(list.map((item) => item.id)),
  )
  const { current, target, request, failed } = state
  const layer = useRef(null)
  const pending = useRef(null)
  const shadow = useRef(null)
  const animation = useRef(null)
  useLayoutEffect(() => () => animation.current?.finish(), [])
  const directionRef = useRef(1)
  const step = (direction) => {
    directionRef.current = direction
    dispatch({ type: 'step', direction })
  }
  const select = (id) => {
    directionRef.current = state.ids.indexOf(id) < state.ids.indexOf(current) ? -1 : 1
    dispatch({ type: 'select', id })
  }

  // Only a new intent starts an exchange. A midpoint commit must not cancel its entrance.
  useLayoutEffect(() => {
    const direction = directionRef.current
    const image = pending.current
    if (!image) return
    const media = matchMedia('(prefers-reduced-motion: reduce)')
    let stale = false
    let timeline
    let context
    let resetLayers
    let resolveMotion
    let controller
    let decoded = false
    let broken = false
    let committed = false
    const commit = () => {
      if (stale || committed) return
      committed = true
      flushSync(() => dispatch({ type: 'commit', request, failed: broken }))
    }
    // A superseded exit returns to rest. A committed arrival lands before the
    // latest decoded request departs. Neither case snaps a partly visible layer.
    const finish = () => {
      if (!controller || animation.current !== controller) return
      animation.current = null
      timeline?.kill()
      context?.kill()
      resetLayers()
      resolveMotion()
    }
    const reduce = () => {
      if (media.matches) {
        animation.current?.finish()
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
      await animation.current?.finished
      if (stale || committed) return
      if (!module || media.matches) return commit()
      const { gsap } = module
      const mobile = matchMedia('(max-width: 899px)').matches
      const lift = mobile ? 0.16 : 0.22
      const settle = mobile ? 0.32 : 0.42
      const distance = (mobile ? 4 : 6) * direction
      // These two wrappers own no other inline styles. Clear GSAP's cached
      // transform too, including the midpoint set on a reversed timeline.
      const layers = [layer.current, shadow.current]
      resetLayers = () => gsap.set(layers, { clearProps: 'all' })
      controller = {
        finish,
        finished: new Promise((resolve) => {
          resolveMotion = resolve
        }),
      }
      animation.current = controller
      context = gsap.context(() => {
        timeline = gsap
          .timeline({ onComplete: finish, onReverseComplete: finish })
          .to(
            layer.current,
            {
              duration: lift,
              opacity: 0,
              scale: 1.025,
              xPercent: -distance,
              yPercent: -2,
              rotation: -4,
              ease: 'power2.in',
            },
            0,
          )
          .to(shadow.current, { duration: lift, opacity: 0, xPercent: -distance, scale: 1.045 }, 0)
          .call(commit, [], lift)
          .set(layer.current, { xPercent: distance, rotation: 4 }, lift)
          .to(
            layer.current,
            {
              duration: settle,
              opacity: 1,
              scale: 1,
              xPercent: 0,
              yPercent: 0,
              rotation: 0,
              ease: 'power2.out',
            },
            lift,
          )
          .to(
            shadow.current,
            {
              duration: settle,
              opacity: 1,
              startAt: { xPercent: distance },
              xPercent: 0,
              scale: 1,
            },
            lift,
          )
      }, layer)
    }
    media.addEventListener('change', reduce)
    exchange()
    return () => {
      stale = true
      media.removeEventListener('change', reduce)
      if (timeline && animation.current === controller && !committed) {
        if (timeline.time() === 0) finish()
        else timeline.reverse()
      }
    }
  }, [request])

  return {
    item: dishes.find((item) => item.id === current),
    next: target === current ? null : dishes.find((item) => item.id === target),
    select,
    failed,
    layer,
    pending,
    shadow,
    step,
    onError: () => dispatch({ type: 'error', id: current }),
  }
}
