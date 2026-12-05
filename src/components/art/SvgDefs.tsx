/**
 * Shared SVG gradients, referenced by id from every illustrated scene.
 * Rendered once at the root (zero-size, not display:none — Safari ignores
 * gradients inside display:none SVGs).
 */
export default function SvgDefs() {
  return (
    <svg aria-hidden="true" focusable="false" width="0" height="0" style={{ position: 'absolute', width: 0, height: 0, overflow: 'hidden' }}>
      <defs>
        <linearGradient id="g-gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#8f6a2c" />
          <stop offset=".25" stopColor="#e0bd78" />
          <stop offset=".45" stopColor="#fff0c8" />
          <stop offset=".62" stopColor="#c9a45c" />
          <stop offset=".85" stopColor="#e6c88a" />
          <stop offset="1" stopColor="#8a6428" />
        </linearGradient>
        <linearGradient id="g-gold-v" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f6dfa8" />
          <stop offset=".5" stopColor="#c9a45c" />
          <stop offset="1" stopColor="#8a6428" />
        </linearGradient>
        <radialGradient id="g-bauble-burgundy" cx=".36" cy=".32" r=".75">
          <stop offset="0" stopColor="#f2a4b5" />
          <stop offset=".12" stopColor="#b52a4c" />
          <stop offset=".5" stopColor="#650d24" />
          <stop offset="1" stopColor="#24050e" />
        </radialGradient>
        <radialGradient id="g-bauble-gold" cx=".36" cy=".32" r=".75">
          <stop offset="0" stopColor="#fff7dc" />
          <stop offset=".18" stopColor="#ecd08f" />
          <stop offset=".55" stopColor="#b88f45" />
          <stop offset="1" stopColor="#4d3510" />
        </radialGradient>
        <radialGradient id="g-bauble-champagne" cx=".36" cy=".32" r=".75">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset=".2" stopColor="#f7ecd6" />
          <stop offset=".6" stopColor="#cbb48a" />
          <stop offset="1" stopColor="#5e4a2a" />
        </radialGradient>
        <radialGradient id="g-glow" cx=".5" cy=".5" r=".5">
          <stop offset="0" stopColor="#fff3cf" stopOpacity="1" />
          <stop offset=".25" stopColor="#ffd98a" stopOpacity=".75" />
          <stop offset="1" stopColor="#e0a640" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="g-glow-soft" cx=".5" cy=".5" r=".5">
          <stop offset="0" stopColor="#ffe2a3" stopOpacity=".55" />
          <stop offset="1" stopColor="#e0a640" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="g-flame" cx=".5" cy=".7" r=".6">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset=".3" stopColor="#ffe9a8" />
          <stop offset=".7" stopColor="#f2a33a" />
          <stop offset="1" stopColor="#c2541a" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="g-candle" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#d9c7a3" />
          <stop offset=".35" stopColor="#fff8ea" />
          <stop offset="1" stopColor="#cdb68c" />
        </linearGradient>
        <linearGradient id="g-pine" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2f5444" />
          <stop offset="1" stopColor="#0f2219" />
        </linearGradient>
        <linearGradient id="g-wood" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#3a0c18" />
          <stop offset=".5" stopColor="#5a1426" />
          <stop offset="1" stopColor="#2c0811" />
        </linearGradient>
        <linearGradient id="g-burgundy-v" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7d1530" />
          <stop offset="1" stopColor="#360b18" />
        </linearGradient>
        <linearGradient id="g-champagne-ribbon" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#c8ae7f" />
          <stop offset=".35" stopColor="#fff6e8" />
          <stop offset=".6" stopColor="#e7d3ad" />
          <stop offset="1" stopColor="#b3966a" />
        </linearGradient>
        <linearGradient id="g-night" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0d0610" />
          <stop offset=".55" stopColor="#24091a" />
          <stop offset="1" stopColor="#3c0f22" />
        </linearGradient>
        <linearGradient id="g-stone" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3a1520" />
          <stop offset="1" stopColor="#22080f" />
        </linearGradient>
        <radialGradient id="g-fire" cx=".5" cy=".9" r=".9">
          <stop offset="0" stopColor="#fff2c4" />
          <stop offset=".25" stopColor="#ffbf55" />
          <stop offset=".6" stopColor="#d9621f" />
          <stop offset="1" stopColor="#5a1208" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="g-crystal" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity=".95" />
          <stop offset=".5" stopColor="#f3e5cb" stopOpacity=".6" />
          <stop offset="1" stopColor="#c9a45c" stopOpacity=".8" />
        </linearGradient>
        <radialGradient id="g-vignette" cx=".5" cy=".45" r=".75">
          <stop offset=".55" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#0b0206" stopOpacity=".85" />
        </radialGradient>
        <pattern id="damask" width="60" height="80" patternUnits="userSpaceOnUse">
          <rect width="60" height="80" fill="#4a0f22" />
          <path d="M30 6 C40 20 48 30 30 40 C12 30 20 20 30 6Z M30 46 C40 58 46 66 30 76 C14 66 20 58 30 46Z" fill="#5a1429" />
          <circle cx="0" cy="40" r="3" fill="#5a1429" />
          <circle cx="60" cy="40" r="3" fill="#5a1429" />
        </pattern>
        <linearGradient id="floor" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#5a2a1c" />
          <stop offset=".4" stopColor="#3a120f" />
          <stop offset="1" stopColor="#1a0507" />
        </linearGradient>
      </defs>
    </svg>
  );
}
