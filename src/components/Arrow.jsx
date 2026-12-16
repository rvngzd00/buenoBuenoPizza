export function Arrow({ direction = 'up' }) {
  return (
    <svg
      className={'arrow ' + direction}
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M3 12h18m-8-8 8 8-8 8" />
    </svg>
  )
}
