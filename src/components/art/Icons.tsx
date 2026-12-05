/** Delicate gold line icons. */
const base = { fill: 'none', stroke: 'url(#g-gold)', strokeWidth: 1.4, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };

export function IconCalendar({ className = 'h-7 w-7' }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <g {...base}>
        <rect x="5" y="7.5" width="22" height="19" rx="2" />
        <path d="M5 13 H27 M11 4.5 V10 M21 4.5 V10" />
        <path d="M16 16.5 l1.2 2.4 2.6.4-1.9 1.8.5 2.6-2.4-1.3-2.4 1.3.5-2.6-1.9-1.8 2.6-.4z" />
      </g>
    </svg>
  );
}

export function IconClock({ className = 'h-7 w-7' }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <g {...base}>
        <circle cx="16" cy="17" r="10.5" />
        <path d="M16 10.5 V17 L20.5 19.5 M13 4.5 H19 M16 4.5 V6.5" />
      </g>
    </svg>
  );
}

export function IconPin({ className = 'h-7 w-7' }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <g {...base}>
        <path d="M16 28 C16 28 7 18.5 7 12.5 A9 9 0 0 1 25 12.5 C25 18.5 16 28 16 28Z" />
        <circle cx="16" cy="12.5" r="3.4" />
      </g>
    </svg>
  );
}

export function IconSnowflake({ className = 'h-5 w-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <g {...base} strokeWidth={1.2}>
        <path d="M12 2 V22 M3.3 7 L20.7 17 M3.3 17 L20.7 7" />
        <path d="M9.5 3.5 L12 6 L14.5 3.5 M9.5 20.5 L12 18 L14.5 20.5" />
      </g>
    </svg>
  );
}

export function IconWhatsApp({ className = 'h-5 w-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" fill="currentColor">
      <path d="M12 2.2a9.7 9.7 0 0 0-8.4 14.6L2.2 21.8l5.1-1.3A9.7 9.7 0 1 0 12 2.2Zm0 17.7a8 8 0 0 1-4.1-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8 8 0 1 1 12 19.9Zm4.4-6c-.2-.1-1.4-.7-1.7-.8-.2-.1-.4-.1-.5.1l-.8.9c-.1.2-.3.2-.5.1a6.6 6.6 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.5-.4h-.5a.9.9 0 0 0-.7.3 2.8 2.8 0 0 0-.9 2.1 4.9 4.9 0 0 0 1 2.6 11.2 11.2 0 0 0 4.3 3.8c1.6.7 2.2.8 3 .6a2.6 2.6 0 0 0 1.7-1.2 2.1 2.1 0 0 0 .1-1.2c0-.1-.2-.2-.4-.3Z" />
    </svg>
  );
}
