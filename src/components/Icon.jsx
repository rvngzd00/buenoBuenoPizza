const paths = {
  pin: 'M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
  book: 'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14M5 9l4 .5M5 13l4 .5M15 9.5l4-.5M15 13.5l4-.5',
  phone:
    'M4 3l4-1 3 6-2.8 2.5q1.6 3.4 5.3 5.3L16 13l6 3-1 4c-.5 1.8-3 2.2-5 1.4A22 22 0 0 1 2.6 8C1.8 6 2.2 3.5 4 3Z',
  copy: 'M8 8h13v13H8ZM4 16H3V3h13v1',
  check: 'M4 13l5 5L21 5',
  heart: 'M12 21C9 18 2 14 2 8a5.5 5.5 0 0 1 10-3 5.5 5.5 0 0 1 10 3c0 6-7 10-10 13Z',
  search: 'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0Zm-2 5 6 6',
}
export function Icon({ name }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="20"
      height="20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={paths[name]} />
    </svg>
  )
}

export function OvenMark() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 70 60"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M5 49C4 10 64 6 65 49ZM2 55Q35 54 68 55M14 48a21 21 0 0 1 42 0M18 37l-7-5M26 30l-4-8M35 28v-9M44 30l4-8M52 37l7-5M5 42l9 1M56 43l9-1M35 10V3M21 13l-4-7M49 13l4-7M10 19l-5-4M60 19l5-4" />
      <path
        stroke="none"
        fill="currentColor"
        d="M28 49q-5-5 1-11 0 4 3 3 4-5 1-10 8 3 7 12l4-5q3 7-2 11h-5q3-3-1-8-1 4-4 5l1 3Z"
      />
    </svg>
  )
}
