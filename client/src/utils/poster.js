export const POSTER_FALLBACK =
  "data:image/svg+xml;charset=UTF-8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="300" height="450" viewBox="0 0 300 450">
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#18181f"/>
          <stop offset="100%" stop-color="#0d0d12"/>
        </linearGradient>
      </defs>
      <rect width="300" height="450" fill="url(#g)"/>
      <rect x="20" y="20" width="260" height="410" rx="12" fill="none" stroke="#27272a" stroke-width="2" stroke-dasharray="6 6"/>
      <g fill="#52525b" transform="translate(115, 175)">
        <rect x="0" y="10" width="70" height="50" rx="6" fill="none" stroke="#52525b" stroke-width="3"/>
        <circle cx="22" cy="28" r="6"/>
        <path d="M8 52 L28 34 L44 48 L56 38 L64 52 Z"/>
      </g>
      <text x="150" y="275" text-anchor="middle" fill="#71717a" font-family="Inter, Arial, sans-serif" font-size="14" font-weight="600">No Poster Available</text>
    </svg>`
  );

export function getPosterUrl(poster) {
  if (!poster || poster === 'N/A' || !poster.startsWith('http')) {
    return POSTER_FALLBACK;
  }
  return poster;
}
