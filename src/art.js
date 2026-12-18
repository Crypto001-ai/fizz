// Illustrated citrus slices and the FIZZ aluminium can, drawn as inline SVG.

export const FRUITS = {
  bloodOrange: { name: "Blood orange", rind: "#E2521F", pith: "#FFE3C4", flesh: "#B3172B", flesh2: "#D8332F", seg: "#F2785A" },
  yuzu: { name: "Yuzu", rind: "#F2B705", pith: "#FFF6D6", flesh: "#FFD84A", flesh2: "#FFE98A", seg: "#FFF3BF" },
  lime: { name: "Lime", rind: "#4E9A1F", pith: "#E9F7C8", flesh: "#A6DC3A", flesh2: "#C8F53B", seg: "#E6F9A8" },
  grapefruit: { name: "Pink grapefruit", rind: "#F4B23C", pith: "#FFF0E6", flesh: "#FF7E9D", flesh2: "#FFA3B8", seg: "#FFD6E0" },
  calamansi: { name: "Calamansi", rind: "#F29A0B", pith: "#FFF1C2", flesh: "#FFC21A", flesh2: "#FFDA5C", seg: "#FFF0B0" },
  lemon: { name: "Lemon", rind: "#F5C518", pith: "#FFFBE0", flesh: "#FFE45C", flesh2: "#FFF08A", seg: "#FFF9CF" },
};

let uid = 0;

function round(n) {
  return Math.round(n * 100) / 100;
}

/** A round citrus slice seen face-on. */
export function sliceSVG(key, segments = 10) {
  const f = FRUITS[key];
  const id = `sl${uid++}`;
  const cx = 100;
  const cy = 100;
  const rIn = 76;
  let segs = "";
  const gap = 3.2; // degrees of pith between segments
  for (let i = 0; i < segments; i += 1) {
    const a0 = ((i * 360) / segments + gap / 2 - 90) * (Math.PI / 180);
    const a1 = (((i + 1) * 360) / segments - gap / 2 - 90) * (Math.PI / 180);
    const x0 = cx + Math.cos(a0) * rIn;
    const y0 = cy + Math.sin(a0) * rIn;
    const x1 = cx + Math.cos(a1) * rIn;
    const y1 = cy + Math.sin(a1) * rIn;
    const x2 = cx + Math.cos(a1) * 12;
    const y2 = cy + Math.sin(a1) * 12;
    const x3 = cx + Math.cos(a0) * 12;
    const y3 = cy + Math.sin(a0) * 12;
    segs += `<path d="M${round(x3)} ${round(y3)} L${round(x0)} ${round(y0)} A${rIn} ${rIn} 0 0 1 ${round(x1)} ${round(y1)} L${round(x2)} ${round(y2)} A12 12 0 0 0 ${round(x3)} ${round(y3)} Z" fill="url(#${id}-f)" />`;
    // juicy highlight streak inside each segment
    const am = (a0 + a1) / 2;
    const hx = cx + Math.cos(am) * 48;
    const hy = cy + Math.sin(am) * 48;
    segs += `<ellipse cx="${round(hx)}" cy="${round(hy)}" rx="5" ry="17" fill="${f.seg}" opacity="0.55" transform="rotate(${round((am * 180) / Math.PI + 90)} ${round(hx)} ${round(hy)})" />`;
  }
  // small juice vesicles
  let dots = "";
  for (let i = 0; i < 26; i += 1) {
    const a = i * 2.39996;
    const r = 20 + ((i * 37) % 52);
    dots += `<circle cx="${round(cx + Math.cos(a) * r)}" cy="${round(cy + Math.sin(a) * r)}" r="${1.2 + (i % 3) * 0.5}" fill="#fff" opacity="0.28" />`;
  }
  return `<svg viewBox="0 0 200 200" aria-hidden="true" focusable="false">
    <defs>
      <radialGradient id="${id}-f" cx="40%" cy="35%" r="75%">
        <stop offset="0" stop-color="${f.flesh2}" />
        <stop offset="1" stop-color="${f.flesh}" />
      </radialGradient>
      <linearGradient id="${id}-r" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="${f.rind}" stop-opacity="0.85" />
        <stop offset="0.5" stop-color="${f.rind}" />
        <stop offset="1" stop-color="${f.rind}" stop-opacity="0.8" />
      </linearGradient>
      <clipPath id="${id}-c"><circle cx="100" cy="100" r="97" /></clipPath>
    </defs>
    <g clip-path="url(#${id}-c)">
      <circle cx="100" cy="100" r="97" fill="url(#${id}-r)" />
      <circle cx="100" cy="100" r="86" fill="${f.pith}" />
      ${segs}
      ${dots}
      <circle cx="100" cy="100" r="9" fill="${f.pith}" />
      <path d="M30 62 A80 80 0 0 1 92 20" fill="none" stroke="#fff" stroke-opacity="0.35" stroke-width="7" stroke-linecap="round" />
      <ellipse cx="62" cy="44" rx="18" ry="8" fill="#fff" opacity="0.25" transform="rotate(-38 62 44)" />
    </g>
  </svg>`;
}

/** A citrus wedge (half slice) for variety. */
export function wedgeSVG(key) {
  const f = FRUITS[key];
  const id = `wd${uid++}`;
  return `<svg viewBox="0 0 200 120" aria-hidden="true" focusable="false">
    <defs>
      <linearGradient id="${id}-f" x1="0" y1="1" x2="0" y2="0">
        <stop offset="0" stop-color="${f.flesh}" />
        <stop offset="1" stop-color="${f.flesh2}" />
      </linearGradient>
    </defs>
    <path d="M6 108 A94 94 0 0 1 194 108 Z" fill="${f.rind}" />
    <path d="M17 106 A83 83 0 0 1 183 106 Z" fill="${f.pith}" />
    <path d="M27 104 A73 73 0 0 1 173 104 Z" fill="url(#${id}-f)" />
    <g stroke="${f.pith}" stroke-width="3.4" stroke-linecap="round">
      <path d="M100 104 L100 34" /><path d="M100 104 L62 44" /><path d="M100 104 L138 44" />
      <path d="M100 104 L36 72" /><path d="M100 104 L164 72" />
    </g>
    <path d="M40 70 A70 70 0 0 1 80 34" fill="none" stroke="#fff" stroke-opacity="0.35" stroke-width="5" stroke-linecap="round" />
  </svg>`;
}

export const FLAVOURS = {
  "blood-orange": {
    label: "Blood Orange",
    top: "#F0462A",
    mid: "#C8232C",
    bottom: "#7E0F22",
    ink: "#FFF4E6",
    accent: "#FFC15A",
    fruit: "bloodOrange",
    tag: "RUBY · JAMMY · TART",
  },
  "yuzu-lime": {
    label: "Yuzu Lime",
    top: "#DDFB63",
    mid: "#B6EA2E",
    bottom: "#6FB316",
    ink: "#14210A",
    accent: "#1F6B2A",
    fruit: "lime",
    tag: "ZESTY · FLORAL · GREEN",
  },
  "pink-grapefruit": {
    label: "Pink Grapefruit",
    top: "#FFB0C2",
    mid: "#FF7E9D",
    bottom: "#E44C77",
    ink: "#3A0A1C",
    accent: "#FFF0E6",
    fruit: "grapefruit",
    tag: "BITTER · HONEYED · PINK",
  },
  "calamansi-gold": {
    label: "Calamansi Gold",
    top: "#FFE07A",
    mid: "#FFC21A",
    bottom: "#F08A0A",
    ink: "#2B1A00",
    accent: "#FFF6D6",
    fruit: "calamansi",
    tag: "SUNNY · CITRUSY · GOLD",
  },
};

function droplets(seedStart) {
  let s = seedStart;
  const rand = () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
  let out = "";
  for (let i = 0; i < 46; i += 1) {
    const x = 66 + rand() * 268;
    const y = 96 + rand() * 560;
    const r = 1.6 + rand() * 4.2;
    const streak = rand() > 0.86 ? 10 + rand() * 26 : 0;
    if (streak) {
      out += `<path d="M${round(x)} ${round(y - streak)} Q${round(x + r * 0.4)} ${round(y)} ${round(x)} ${round(y + r)}" stroke="#fff" stroke-opacity="0.28" stroke-width="${round(r * 1.1)}" stroke-linecap="round" fill="none" />`;
    }
    out += `<ellipse cx="${round(x)}" cy="${round(y)}" rx="${round(r)}" ry="${round(r * 1.18)}" fill="#ffffff" fill-opacity="0.22" />`;
    out += `<ellipse cx="${round(x + r * 0.25)}" cy="${round(y + r * 0.45)}" rx="${round(r * 0.8)}" ry="${round(r * 0.6)}" fill="#3a0d00" fill-opacity="0.12" />`;
    out += `<circle cx="${round(x - r * 0.32)}" cy="${round(y - r * 0.4)}" r="${round(r * 0.34)}" fill="#fff" fill-opacity="0.9" />`;
  }
  return out;
}

/**
 * Detailed aluminium soda can.
 * @param {string} flavour key of FLAVOURS
 * @param {{tab?: boolean, seed?: number}} opts
 */
export function canSVG(flavour = "blood-orange", opts = {}) {
  const f = FLAVOURS[flavour] || FLAVOURS["blood-orange"];
  const id = `can${uid++}`;
  const seed = opts.seed || 7;
  const words = f.label.split(" ");
  const labelFont = words.join(" ").length > 14 ? 40 : 48;

  const tab = `
    <g class="tab-group">
      <ellipse cx="200" cy="80" rx="25" ry="15" fill="url(#${id}-metal)" stroke="#8d8d92" stroke-width="1.5" />
      <ellipse cx="200" cy="80" rx="15" ry="8" fill="#9a9aa0" />
      <ellipse cx="200" cy="80" rx="15" ry="8" fill="none" stroke="#6f6f75" stroke-width="1.2" />
      <circle cx="200" cy="60" r="5.5" fill="#b9b9be" stroke="#77777c" stroke-width="1.2" />
      <circle cx="198.5" cy="58.5" r="1.8" fill="#fff" opacity="0.8" />
      <path d="M180 76 Q200 68 220 76" stroke="#fff" stroke-opacity="0.7" stroke-width="2" fill="none" />
    </g>`;

  return `<svg viewBox="0 0 400 760" aria-hidden="true" focusable="false" class="can-svg" data-flavour="${flavour}">
    <defs>
      <linearGradient id="${id}-body" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stop-color="#6d6d73" />
        <stop offset="0.06" stop-color="#b9b9bf" />
        <stop offset="0.14" stop-color="#f4f4f6" />
        <stop offset="0.2" stop-color="#c9c9cf" />
        <stop offset="0.34" stop-color="#ececef" />
        <stop offset="0.5" stop-color="#ffffff" />
        <stop offset="0.66" stop-color="#dededf" />
        <stop offset="0.8" stop-color="#b3b3b9" />
        <stop offset="0.9" stop-color="#8a8a90" />
        <stop offset="1" stop-color="#5c5c62" />
      </linearGradient>
      <linearGradient id="${id}-label" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="${f.top}" />
        <stop offset="0.5" stop-color="${f.mid}" />
        <stop offset="1" stop-color="${f.bottom}" />
      </linearGradient>
      <linearGradient id="${id}-shade" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stop-color="#000" stop-opacity="0.42" />
        <stop offset="0.08" stop-color="#000" stop-opacity="0.12" />
        <stop offset="0.16" stop-color="#fff" stop-opacity="0.38" />
        <stop offset="0.26" stop-color="#fff" stop-opacity="0.08" />
        <stop offset="0.48" stop-color="#fff" stop-opacity="0.22" />
        <stop offset="0.62" stop-color="#fff" stop-opacity="0" />
        <stop offset="0.84" stop-color="#000" stop-opacity="0.18" />
        <stop offset="1" stop-color="#000" stop-opacity="0.5" />
      </linearGradient>
      <radialGradient id="${id}-lid" cx="40%" cy="35%" r="75%">
        <stop offset="0" stop-color="#fbfbfd" />
        <stop offset="0.6" stop-color="#d3d3d8" />
        <stop offset="1" stop-color="#8f8f95" />
      </radialGradient>
      <linearGradient id="${id}-metal" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#f7f7f9" />
        <stop offset="1" stop-color="#a6a6ac" />
      </linearGradient>
      <linearGradient id="${id}-gloss" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#fff" stop-opacity="0" />
        <stop offset="0.5" stop-color="#fff" stop-opacity="0.55" />
        <stop offset="1" stop-color="#fff" stop-opacity="0" />
      </linearGradient>
      <clipPath id="${id}-clip">
        <path d="M62 92 C62 80 70 74 84 72 L316 72 C330 74 338 80 338 92 L338 668 C338 684 330 692 316 696 L84 696 C70 692 62 684 62 668 Z" />
      </clipPath>
    </defs>

    <!-- ground shadow -->
    <ellipse cx="200" cy="716" rx="150" ry="18" fill="#000" opacity="0.22" />

    <!-- body -->
    <path d="M62 92 C62 80 70 74 84 72 L316 72 C330 74 338 80 338 92 L338 668 C338 684 330 692 316 696 L84 696 C70 692 62 684 62 668 Z" fill="url(#${id}-body)" />

    <!-- bottom rim -->
    <path d="M62 660 C62 690 80 706 120 710 L280 710 C320 706 338 690 338 660 L338 668 C338 684 330 692 316 696 L84 696 C70 692 62 684 62 668 Z" fill="#8b8b91" opacity="0.55" />
    <ellipse cx="200" cy="706" rx="118" ry="12" fill="#6e6e74" opacity="0.5" />

    <!-- printed label -->
    <g clip-path="url(#${id}-clip)">
      <rect class="can-label" x="62" y="150" width="276" height="470" fill="url(#${id}-label)" />
      <g class="can-art">
        <!-- decorative citrus pattern -->
        <g opacity="0.16" fill="${f.ink}">
          <circle cx="92" cy="200" r="34" /><circle cx="318" cy="560" r="46" /><circle cx="80" cy="520" r="22" /><circle cx="320" cy="250" r="20" />
        </g>
        <path d="M62 168 Q200 196 338 168" stroke="${f.ink}" stroke-opacity="0.55" stroke-width="2" fill="none" />
        <path d="M62 604 Q200 576 338 604" stroke="${f.ink}" stroke-opacity="0.55" stroke-width="2" fill="none" />

        <text x="200" y="222" text-anchor="middle" font-family="Space Grotesk Variable, sans-serif" font-weight="600" font-size="15" letter-spacing="4.5" fill="${f.ink}">SPARKLING CITRUS SODA</text>

        <text x="200" y="372" text-anchor="middle" font-family="Bricolage Grotesque Variable, sans-serif" font-weight="800" font-size="128" letter-spacing="-7" fill="${f.ink}">FIZZ</text>
        <circle cx="312" cy="262" r="7" fill="${f.accent}" />

        <!-- small slice illustration -->
        <g transform="translate(200 432)">
          <circle r="30" fill="${f.accent}" opacity="0.95" />
          <circle r="24" fill="${f.ink}" opacity="0.18" />
          <g stroke="${f.ink}" stroke-opacity="0.75" stroke-width="2.2">
            <path d="M0 -24 V24" /><path d="M-24 0 H24" /><path d="M-17 -17 L17 17" /><path d="M17 -17 L-17 17" />
          </g>
          <circle r="5" fill="${f.accent}" />
        </g>

        <text x="200" y="520" text-anchor="middle" font-family="Bricolage Grotesque Variable, sans-serif" font-weight="700" font-size="${labelFont}" letter-spacing="-1.2" fill="${f.ink}">${words.length > 1 ? `<tspan x="200" dy="0">${words[0]}</tspan><tspan x="200" dy="${labelFont * 0.95}">${words.slice(1).join(" ")}</tspan>` : f.label}</text>
        <text x="200" y="586" text-anchor="middle" font-family="Space Grotesk Variable, sans-serif" font-weight="600" font-size="12" letter-spacing="3" fill="${f.ink}" opacity="0.85">${f.tag}</text>
      </g>

      <!-- cylindrical lighting over the print -->
      <rect x="62" y="70" width="276" height="630" fill="url(#${id}-shade)" />
      <!-- glossy specular stripes -->
      <rect x="98" y="70" width="16" height="630" fill="url(#${id}-gloss)" opacity="0.55" />
      <rect x="122" y="70" width="5" height="630" fill="#fff" opacity="0.35" />
      <rect x="286" y="70" width="8" height="630" fill="#fff" opacity="0.12" />

      <!-- condensation -->
      <g class="can-drops">${droplets(seed)}</g>
    </g>

    <!-- top neck + lid -->
    <path d="M62 92 C62 80 70 74 84 72 L90 62 L310 62 L316 72 C330 74 338 80 338 92 C338 104 300 112 200 112 C100 112 62 104 62 92 Z" fill="url(#${id}-body)" />
    <ellipse cx="200" cy="62" rx="112" ry="24" fill="#a9a9af" />
    <ellipse cx="200" cy="60" rx="106" ry="21" fill="url(#${id}-lid)" />
    <ellipse cx="200" cy="60" rx="92" ry="16.5" fill="none" stroke="#8c8c92" stroke-width="1.6" />
    <ellipse cx="200" cy="60" rx="112" ry="24" fill="none" stroke="#f4f4f6" stroke-width="2" opacity="0.8" />
    <!-- score line of the opening -->
    <path d="M176 52 C170 40 186 32 204 33 C224 34 232 44 224 52 C218 58 186 60 176 52 Z" fill="#bfbfc5" stroke="#7d7d83" stroke-width="1.4" />
    <path class="can-hole" d="M178 52 C173 42 187 35 204 36 C221 37 229 45 222 51 C216 56 187 58 178 52 Z" fill="#1a1210" opacity="0" />
    ${opts.tab === false ? "" : tab}
    <!-- lid highlight -->
    <path d="M112 56 Q150 42 196 44" stroke="#fff" stroke-opacity="0.8" stroke-width="3" fill="none" stroke-linecap="round" />
  </svg>`;
}
