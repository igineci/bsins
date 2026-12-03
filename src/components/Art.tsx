/*
 * Inline SVG "3D" assets: metallic shield, retro envelope, NBS seal.
 * Each renders once per page, so the static gradient ids do not collide.
 */

const OUTER = 'M100 4 L190 32 V110 C190 168 150 208 100 228 C50 208 10 168 10 110 V32 Z';
const MID = 'M100 11 L183 37 V110 C183 163 146 200 100 220 C54 200 17 163 17 110 V37 Z';
const INNER = 'M100 22 L172 44 V110 C172 156 140 188 100 206 C60 188 28 156 28 110 V44 Z';

/** Brass-rimmed enamel shield carrying the years of experience. */
export function Shield3D({ value, label }: { value: number | string; label: string }) {
  return (
    <svg className="shield" viewBox="0 0 200 232" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="sh-gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ecd9a8" />
          <stop offset=".18" stopColor="#d8bd7f" />
          <stop offset=".4" stopColor="#c6a15b" />
          <stop offset=".56" stopColor="#8f6e36" />
          <stop offset=".74" stopColor="#d4b676" />
          <stop offset="1" stopColor="#7a5c28" />
        </linearGradient>
        <linearGradient id="sh-bevel" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f3e6c4" />
          <stop offset="1" stopColor="#7a5c28" />
        </linearGradient>
        <radialGradient id="sh-blue" cx=".38" cy=".26" r=".9">
          <stop offset="0" stopColor="#26324a" />
          <stop offset=".32" stopColor="#1a2438" />
          <stop offset=".72" stopColor="#121a29" />
          <stop offset="1" stopColor="#0a0f18" />
        </radialGradient>
        <linearGradient id="sh-gloss" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity=".1" />
          <stop offset=".5" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="sh-num" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f0dfb4" />
          <stop offset=".48" stopColor="#d9bd80" />
          <stop offset=".52" stopColor="#b8954f" />
          <stop offset="1" stopColor="#e2c88f" />
        </linearGradient>
        <clipPath id="sh-clip">
          <path d={INNER} />
        </clipPath>
      </defs>

      {/* Gold bezel with a bevel line and a dark outer edge. */}
      <path d={OUTER} fill="url(#sh-gold)" stroke="#5e4620" strokeWidth="1.5" />
      <path d={MID} fill="none" stroke="url(#sh-bevel)" strokeWidth="1.2" opacity=".85" />

      {/* Deep-blue enamel: fill, inner shadow, diagonal gloss sweep. */}
      <path d={INNER} fill="url(#sh-blue)" />
      <g clipPath="url(#sh-clip)">
        <path d={INNER} fill="none" stroke="#000" strokeOpacity=".45" strokeWidth="10" />
        <path d="M0 0 H200 L0 160 Z" fill="url(#sh-gloss)" />
      </g>
      <path d={INNER} fill="none" stroke="#5e4620" strokeWidth="2" />

      <text className="shield__num" x="100" y="132" textAnchor="middle" fill="url(#sh-num)" stroke="#5e4620" strokeWidth=".8">
        {value}
      </text>
      <text className="shield__label" x="100" y="158" textAnchor="middle">
        {label.toUpperCase()}
      </text>

      {/* Rim highlight on top. */}
      <path d={OUTER} fill="url(#sh-gloss)" opacity=".35" pointerEvents="none" />
    </svg>
  );
}

/** Miniature envelope with a wax seal for the form window's title bar. */
export function Envelope() {
  return (
    <svg className="envelope" viewBox="0 0 32 24" width="30" height="22" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="env-paper" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#e6dcc6" />
        </linearGradient>
        <linearGradient id="env-flap" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f6efdf" />
          <stop offset="1" stopColor="#dccfb2" />
        </linearGradient>
        <radialGradient id="env-seal" cx=".35" cy=".3" r=".8">
          <stop offset="0" stopColor="#ecd9a8" />
          <stop offset=".6" stopColor="#c6a15b" />
          <stop offset="1" stopColor="#8a6a32" />
        </radialGradient>
      </defs>
      <rect x="1" y="2" width="30" height="20" rx="2" fill="url(#env-paper)" stroke="#8a6a32" />
      <path d="M1.5 21 L12 12 M30.5 21 L20 12" stroke="#b9a77f" fill="none" />
      <path d="M1.5 3 L16 14 L30.5 3" fill="url(#env-flap)" stroke="#8a6a32" strokeLinejoin="round" />
      <circle cx="16" cy="13" r="3" fill="url(#env-seal)" stroke="#5e4620" strokeWidth=".6" />
    </svg>
  );
}

/** Brass embossed seal with the licence line set around the rim. */
export function NbsStamp({ text, detail }: { text: string; detail: string }) {
  return (
    <svg className="stamp" viewBox="0 0 100 100" role="img" aria-label={`${text}: ${detail}`}>
      <title>{`${text} · ${detail}`}</title>
      <defs>
        <radialGradient id="sp-gold" cx=".35" cy=".3" r=".8">
          <stop offset="0" stopColor="#ecd9a8" />
          <stop offset=".3" stopColor="#d4b676" />
          <stop offset=".68" stopColor="#b08a46" />
          <stop offset="1" stopColor="#6b5025" />
        </radialGradient>
        <radialGradient id="sp-core" cx=".62" cy=".7" r=".85">
          <stop offset="0" stopColor="#e2c88f" />
          <stop offset=".55" stopColor="#c6a15b" />
          <stop offset="1" stopColor="#9c7a3c" />
        </radialGradient>
        <path id="sp-arc" d="M50 50 m-37 0 a37 37 0 1 1 74 0 a37 37 0 1 1 -74 0" />
      </defs>
      <circle cx="50" cy="50" r="48" fill="url(#sp-gold)" stroke="#5e4620" />
      <circle cx="50" cy="50" r="45.5" fill="none" stroke="#f3e6c4" strokeOpacity=".4" strokeWidth="2" strokeDasharray="1.4 1.4" />
      <circle cx="50" cy="50" r="29.5" fill="none" stroke="#f3e6c4" strokeOpacity=".45" />
      <circle cx="50" cy="50" r="28" fill="url(#sp-core)" stroke="#5e4620" strokeWidth=".8" />
      <text className="stamp__ring">
        <textPath href="#sp-arc" textLength="226" lengthAdjust="spacing">
          {`${text.toUpperCase()} •`}
        </textPath>
      </text>
      <path d="M38 51 l8 8 16-17" fill="none" stroke="#f3e6c4" strokeOpacity=".45" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" transform="translate(0 1.2)" />
      <path d="M38 51 l8 8 16-17" fill="none" stroke="#2a1f0c" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
