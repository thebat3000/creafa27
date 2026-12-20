/*
 * PACK ART
 * FUT.packArt(theme) → SVG markup for a foil trading-card pack with crimped,
 * serrated top and bottom edges. Themes: "gold" (CREAFA Pack), "christmas", "starter".
 * FUT.packArt(theme, size) — size sets the "N PLAYERS" label (default 3).
 * Drawn in code (no image files) so it stays sharp at any size.
 */
window.FUT = window.FUT || {};

FUT.packArt = (function () {
  let uid = 0;
  const W = 200, H = 300, TOOTH = 10, DEPTH = 7, CRIMP = 26;

  // Pack outline with zig-zag (serrated) top and bottom
  function outline() {
    let d = `M0,${DEPTH}`;
    for (let x = 0; x < W; x += TOOTH) d += ` L${x + TOOTH / 2},0 L${x + TOOTH},${DEPTH}`;
    d += ` L${W},${H - DEPTH}`;
    for (let x = W; x > 0; x -= TOOTH) d += ` L${x - TOOTH / 2},${H} L${x - TOOTH},${H - DEPTH}`;
    return d + " Z";
  }

  function snowflake(x, y, r, o) {
    const arms = [0, 60, 120].map(a => {
      const rad = a * Math.PI / 180, dx = Math.cos(rad) * r, dy = Math.sin(rad) * r;
      return `<line x1="${x - dx}" y1="${y - dy}" x2="${x + dx}" y2="${y + dy}"/>`;
    }).join("");
    return `<g stroke="#fff" stroke-width="${r / 4}" stroke-linecap="round" opacity="${o}">${arms}</g>`;
  }

  const THEMES = {
    gold: {
      foil: ["#fff3c4", "#f0c75a", "#c8972a", "#8a6612"],
      crimp: "#6e4f0c",
      art(id, n) {
        return `
          <g opacity=".16" stroke="#fff" stroke-width="1.2">
            ${Array.from({ length: 22 }, (_, i) => `<line x1="${-100 + i * 18}" y1="300" x2="${i * 18 + 60}" y2="0"/>`).join("")}
          </g>
          <text x="100" y="62" text-anchor="middle" font-size="15" font-weight="900" letter-spacing="4" fill="#3a2a00">CREAFA 27</text>
          <circle cx="100" cy="135" r="46" fill="#1b1405" stroke="url(#ring${id})" stroke-width="7"/>
          <circle cx="100" cy="135" r="35" fill="none" stroke="#e8c25a" stroke-width="1" opacity=".6"/>
          <text x="100" y="150" text-anchor="middle" font-size="42" font-weight="900" fill="url(#ring${id})">27</text>
          <text x="100" y="212" text-anchor="middle" font-size="24" font-weight="900" letter-spacing="5" fill="#3a2a00">PACK</text>
          <rect x="52" y="226" width="96" height="20" rx="10" fill="#3a2a00"/>
          <text x="100" y="240" text-anchor="middle" font-size="10" font-weight="800" letter-spacing="2" fill="#fbe9a4">${n} PLAYERS</text>`;
      }
    },
    christmas: {
      foil: ["#ff5a6e", "#d4142f", "#a00e25", "#5e0716"],
      crimp: "#0d4a2a",
      art(id, n) {
        const flakes = [[30, 50, 6, .55], [168, 44, 5, .5], [22, 175, 4, .4], [178, 160, 7, .55], [45, 250, 5, .45],
          [160, 235, 4, .4], [140, 75, 3, .4], [62, 100, 3, .35], [176, 102, 3, .35]]
          .map(f => snowflake(...f)).join("");
        return `
          ${flakes}
          <rect x="91" y="0" width="18" height="300" fill="url(#ring${id})" opacity=".95"/>
          <rect x="0" y="126" width="200" height="18" fill="url(#ring${id})" opacity=".95"/>
          <circle cx="100" cy="135" r="44" fill="#0f5132" stroke="url(#ring${id})" stroke-width="6"/>
          <path d="M100,104 l7.6,15.4 17,2.5 -12.3,12 2.9,16.9 -15.2,-8 -15.2,8 2.9,-16.9 -12.3,-12 17,-2.5z" fill="url(#ring${id})"/>
          <g transform="translate(100 162)">
            <path d="M-4,0 c-12,-8 -24,-2 -26,6 c8,-2 16,2 22,0 c-6,4 -8,10 -4,14 c4,-6 8,-12 8,-20z" fill="#1f8a4c"/>
            <path d="M4,0 c12,-8 24,-2 26,6 c-8,-2 -16,2 -22,0 c6,4 8,10 4,14 c-4,-6 -8,-12 -8,-20z" fill="#1f8a4c"/>
            <circle cx="-3" cy="2" r="4" fill="#ff2b45"/><circle cx="4" cy="3" r="4" fill="#ff2b45"/><circle cx="0" cy="-3" r="4" fill="#ff2b45"/>
          </g>
          <rect x="28" y="40" width="144" height="50" rx="10" fill="#8f0c21" stroke="url(#ring${id})" stroke-width="2"/>
          <text x="100" y="60" text-anchor="middle" font-size="18" font-weight="900" letter-spacing="3" fill="#fff4c9" stroke="#5e0716" stroke-width=".6">CHRISTMAS</text>
          <text x="100" y="80" text-anchor="middle" font-size="12" font-weight="900" letter-spacing="6" fill="#ffd76a">SPECIAL</text>
          <path d="M0,250 q20,-14 40,-4 t40,-2 t40,2 t40,-6 t40,2 V300 H0z" fill="#fff" opacity=".92"/>
          <rect x="52" y="214" width="96" height="20" rx="10" fill="#0f5132" stroke="#ffd76a" stroke-width="1.2"/>
          <text x="100" y="228" text-anchor="middle" font-size="10" font-weight="800" letter-spacing="2" fill="#fff4c9">${n} PLAYERS</text>`;
      }
    }
  };

  THEMES.starter = {
    foil: ["#c9ffe2", "#3fd58a", "#13985a", "#08502f"],
    crimp: "#063a22",
    art(id, n) {
      return `
        <g opacity=".14" fill="#fff">
          ${Array.from({ length: 8 }, (_, r) => Array.from({ length: 6 }, (_, c) =>
            `<circle cx="${c * 36 + (r % 2) * 18 + 10}" cy="${r * 38 + 40}" r="3"/>`).join("")).join("")}
        </g>
        <text x="100" y="58" text-anchor="middle" font-size="14" font-weight="900" letter-spacing="4" fill="#06301b">CREAFA 27</text>
        <circle cx="100" cy="132" r="46" fill="#06301b" stroke="url(#ring${id})" stroke-width="7"/>
        <path d="M100,104 c14,8 22,8 28,6 c0,22 -8,40 -28,52 c-20,-12 -28,-30 -28,-52 c6,2 14,2 28,-6z" fill="url(#ring${id})"/>
        <text x="100" y="144" text-anchor="middle" font-size="26" font-weight="900" fill="#06301b">${n}</text>
        <text x="100" y="206" text-anchor="middle" font-size="22" font-weight="900" letter-spacing="3" fill="#06301b">STARTER</text>
        <rect x="58" y="218" width="84" height="20" rx="10" fill="#06301b"/>
        <text x="100" y="232" text-anchor="middle" font-size="10" font-weight="800" letter-spacing="2" fill="#c9ffe2">FREE · ${n} PLAYERS</text>`;
    }
  };

  return function packArt(theme = "gold", size = 3) {
    const t = THEMES[theme] || THEMES.gold;
    const id = ++uid;
    const shape = outline();
    return `
<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" role="img" aria-hidden="true">
  <defs>
    <linearGradient id="foil${id}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${t.foil[0]}"/><stop offset=".35" stop-color="${t.foil[1]}"/>
      <stop offset=".7" stop-color="${t.foil[2]}"/><stop offset="1" stop-color="${t.foil[3]}"/>
    </linearGradient>
    <linearGradient id="ring${id}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#fff6cf"/><stop offset=".5" stop-color="#e8c25a"/><stop offset="1" stop-color="#9c7414"/>
    </linearGradient>
    <linearGradient id="sheen${id}" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/>
    </linearGradient>
    <pattern id="crimp${id}" width="3" height="10" patternUnits="userSpaceOnUse">
      <rect width="1.4" height="10" fill="${t.crimp}" opacity=".45"/>
    </pattern>
    <clipPath id="clip${id}"><path d="${shape}"/></clipPath>
  </defs>
  <g clip-path="url(#clip${id})">
    <rect width="${W}" height="${H}" fill="url(#foil${id})"/>
    ${t.art(id, size)}
    <rect y="0" width="${W}" height="${CRIMP}" fill="url(#crimp${id})"/>
    <rect y="${H - CRIMP}" width="${W}" height="${CRIMP}" fill="url(#crimp${id})"/>
    <rect y="${CRIMP}" width="${W}" height="1.5" fill="#000" opacity=".18"/>
    <rect y="${H - CRIMP - 1.5}" width="${W}" height="1.5" fill="#000" opacity=".18"/>
    <rect class="pk-sheen" x="-120" y="-40" width="90" height="380" fill="url(#sheen${id})" transform="rotate(18)">
      <animate attributeName="x" values="-160;260;260" keyTimes="0;.55;1" dur="3.6s" repeatCount="indefinite"/>
    </rect>
  </g>
  <path d="${shape}" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="1.5"/>
</svg>`;
  };
})();
