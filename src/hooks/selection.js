export function initialSelection(ids) {
  return { ids, current: ids[0], target: ids[0], request: 0, failed: false }
}

export function selection(state, action) {
  const { ids, target, request } = state
  switch (action.type) {
    case 'select':
      if (!ids.includes(action.id) || target === action.id) return state
      return { ...state, target: action.id, request: request + 1 }
    case 'step': {
      const index = (ids.indexOf(target) + action.direction + ids.length) % ids.length
      return { ...state, target: ids[index], request: request + 1 }
    }
    case 'commit':
      if (action.request !== request) return state
      return { ...state, current: target, failed: action.failed }
    case 'error':
      return action.id === state.current ? { ...state, failed: true } : state
    default:
      return state
  }
}
