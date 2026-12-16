import { useRef } from 'react'

// One pointer per plate. Native pan-y and pinch zoom remain available.
export function useDishDrag(step) {
  const pointer = useRef(null)
  function clear(scene) {
    pointer.current = null
    delete scene.dataset.dragging
    scene.style.removeProperty('--dx')
    scene.style.removeProperty('--dy')
  }
  function press(e) {
    const scene = e.currentTarget
    if (!e.isPrimary) return clear(scene)
    if (e.button !== 0) return
    scene.setPointerCapture(e.pointerId)
    pointer.current = { id: e.pointerId, x: e.clientX, y: e.clientY, width: scene.clientWidth }
    scene.dataset.dragging = 'true'
  }
  function move(e) {
    const scene = e.currentTarget
    const from = pointer.current
    if (from) {
      if (from.id !== e.pointerId) return
      const x = e.clientX - from.x
      if (Math.abs(x) < Math.abs(e.clientY - from.y)) return
      const max = from.width * 0.065
      scene.style.setProperty('--dx', max * Math.tanh(x / max) + 'px')
      scene.style.setProperty('--dy', '0px')
      return
    }
    if (
      e.pointerType !== 'mouse' ||
      !matchMedia('(pointer:fine) and (prefers-reduced-motion:no-preference)').matches
    )
      return
    const rect = scene.getBoundingClientRect()
    scene.style.setProperty('--dx', ((e.clientX - rect.x) / rect.width - 0.5) * 8 + 'px')
    scene.style.setProperty('--dy', ((e.clientY - rect.y) / rect.height - 0.5) * 8 + 'px')
  }
  function release(e) {
    const from = pointer.current
    if (from?.id !== e.pointerId) return
    clear(e.currentTarget)
    const dx = e.clientX - from.x
    const dy = e.clientY - from.y
    if (Math.abs(dx) > Math.max(Math.min(52, from.width * 0.14), Math.abs(dy) * 1.25))
      step(dx < 0 ? 1 : -1)
  }
  return {
    onPointerDown: press,
    onPointerMove: move,
    onPointerUp: release,
    onPointerLeave: (e) => {
      if (!pointer.current) clear(e.currentTarget)
    },
    onPointerCancel: (e) => clear(e.currentTarget),
    onLostPointerCapture: (e) => {
      if (pointer.current?.id === e.pointerId) clear(e.currentTarget)
    },
  }
}
