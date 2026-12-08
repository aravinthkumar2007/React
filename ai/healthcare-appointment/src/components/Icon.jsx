function IconPath({ name }) {
  switch (name) {
    case 'search':
      return (
        <>
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.6-3.6" />
        </>
      )
    case 'calendar':
      return (
        <>
          <rect x="3" y="5" width="18" height="16" rx="2" />
          <path d="M8 3v4M16 3v4M3 10h18" />
        </>
      )
    case 'clock':
      return (
        <>
          <circle cx="12" cy="12" r="9" />
          <path d="M12 7v5l3 2" />
        </>
      )
    case 'star':
      return (
        <path
          d="m12 2.8 2.7 5.6 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1L3.2 9.3l6.1-.9L12 2.8Z"
          fill="currentColor"
          stroke="none"
        />
      )
    case 'map-pin':
      return (
        <>
          <path d="M20 10c0 5.5-8 12-8 12S4 15.5 4 10a8 8 0 1 1 16 0Z" />
          <circle cx="12" cy="10" r="2.7" />
        </>
      )
    case 'video':
      return (
        <>
          <rect x="2.5" y="6" width="13" height="12" rx="2.5" />
          <path d="m21.5 8.5-6 3.5 6 3.5v-7Z" />
        </>
      )
    case 'building':
      return (
        <>
          <path d="M4 21V5.5A2.5 2.5 0 0 1 6.5 3h7A2.5 2.5 0 0 1 16 5.5V21" />
          <path d="M16 9h2.5A1.5 1.5 0 0 1 20 10.5V21M2 21h20M7.5 7h2M11.5 7h1M7.5 11h2M11.5 11h1M7.5 15h2M11.5 15h1" />
        </>
      )
    case 'check':
      return <path d="m5 12.5 4.2 4.2L19 7" />
    case 'check-circle':
      return (
        <>
          <circle cx="12" cy="12" r="9" />
          <path d="m8 12.5 2.7 2.7L16 9.5" />
        </>
      )
    case 'close':
      return <path d="M18 6 6 18M6 6l12 12" />
    case 'chevron-down':
      return <path d="m6 9 6 6 6-6" />
    case 'chevron-left':
      return <path d="m15 18-6-6 6-6" />
    case 'chevron-right':
      return <path d="m9 18 6-6-6-6" />
    case 'shield':
      return (
        <>
          <path d="M12 21.5s7.5-3.6 7.5-9.5V5.5L12 2.7 4.5 5.5V12c0 5.9 7.5 9.5 7.5 9.5Z" />
          <path d="m9 12 2 2 4-4" />
        </>
      )
    case 'phone':
      return (
        <path d="M6.6 2.8h2.7l1.4 4-2 1.5a13.5 13.5 0 0 0 5 5l1.5-2 4 1.4v2.7a2.2 2.2 0 0 1-2.4 2.2A17.8 17.8 0 0 1 4.4 5.2a2.2 2.2 0 0 1 2.2-2.4Z" />
      )
    case 'user':
      return (
        <>
          <circle cx="12" cy="8" r="4" />
          <path d="M4.5 21a7.5 7.5 0 0 1 15 0" />
        </>
      )
    case 'filter':
      return <path d="M4 6h16M7 12h10M10 18h4" />
    case 'arrow-right':
      return <path d="M4 12h15m-6-6 6 6-6 6" />
    case 'award':
      return (
        <>
          <circle cx="12" cy="8.5" r="5.5" />
          <path d="m8.5 13.5-1.5 8L12 19l5 2.5-1.5-8" />
        </>
      )
    case 'plus':
      return <path d="M12 5v14M5 12h14" />
    case 'refresh':
      return (
        <>
          <path d="M20.5 12a8.5 8.5 0 1 1-2.7-6.2" />
          <path d="M20.5 4v5h-5" />
        </>
      )
    case 'trash':
      return (
        <>
          <path d="M4 7h16M9 7V4.5h6V7M6.5 7l1 13.5h9L17.5 7M10 11v5M14 11v5" />
        </>
      )
    case 'info':
      return (
        <>
          <circle cx="12" cy="12" r="9" />
          <path d="M12 11v5M12 8h.01" />
        </>
      )
    case 'sun':
      return (
        <>
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
        </>
      )
    case 'cloud':
      return (
        <path d="M7.5 18.5h9.8a3.7 3.7 0 0 0 .4-7.4 5.5 5.5 0 0 0-10.6-1.2A4.4 4.4 0 0 0 7.5 18.5Z" />
      )
    case 'moon':
      return <path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11Z" />
    case 'sparkles':
      return (
        <>
          <path d="m12 3 1.6 4.4L18 9l-4.4 1.6L12 15l-1.6-4.4L6 9l4.4-1.6L12 3Z" />
          <path d="m19 15 .8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15Z" />
        </>
      )
    case 'heart':
      return (
        <path d="M20.5 5.8a5.2 5.2 0 0 0-7.4 0L12 6.9l-1.1-1.1a5.2 5.2 0 0 0-7.4 7.4l1.1 1.1L12 22l7.4-7.7 1.1-1.1a5.2 5.2 0 0 0 0-7.4Z" />
      )
    case 'file':
      return (
        <>
          <path d="M6 2.8h7.5L19 8.3V21H6V2.8Z" />
          <path d="M13.5 3v5.5H19M9 12h6M9 16h6" />
        </>
      )
    case 'message':
      return (
        <path d="M20.5 11.5a8 8 0 0 1-8 8 8.6 8.6 0 0 1-3.2-.6L4 20.5l1.6-4.7A8 8 0 1 1 20.5 11.5Z" />
      )
    default:
      return <circle cx="12" cy="12" r="8" />
  }
}

export default function Icon({ name, size = 20, className = '', strokeWidth = 1.8 }) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <IconPath name={name} />
    </svg>
  )
}
