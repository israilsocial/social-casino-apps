// Shared drawing helpers for the game artwork. Symbols use a 200x200 box, covers 320x320.
const DARK = "#3a1d08";
const pt = (r, deg, cx = 100, cy = 100) => {
  const a = ((deg - 90) * Math.PI) / 180;
  return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
};
const poly = (pts) => pts.map((p) => p.map((v) => v.toFixed(1)).join(",")).join(" ");
const each = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join("");

const grad = (id, stops, extra = 'x1="0" y1="0" x2="0" y2="1"') =>
  `<linearGradient id="${id}" ${extra}>${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join("")}</linearGradient>`;
const radial = (id, stops, extra = 'cx=".36" cy=".3" r=".8"') =>
  `<radialGradient id="${id}" ${extra}>${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join("")}</radialGradient>`;
const bevel = (id, blur, height, shine) => `<filter id="${id}" x="-15%" y="-15%" width="130%" height="130%" color-interpolation-filters="sRGB">
  <feGaussianBlur in="SourceAlpha" stdDeviation="${blur}" result="b"/>
  <feDiffuseLighting in="b" surfaceScale="${height}" diffuseConstant="1.08" lighting-color="#fff6e4" result="d"><feDistantLight azimuth="235" elevation="58"/></feDiffuseLighting>
  <feComposite in="SourceGraphic" in2="d" operator="arithmetic" k1="1.12" k2="0.08" k3="0" k4="0" result="lit"/>
  <feSpecularLighting in="b" surfaceScale="${height}" specularConstant="${shine}" specularExponent="26" lighting-color="#fffbe6" result="s"><feDistantLight azimuth="235" elevation="50"/></feSpecularLighting>
  <feComposite in="s" in2="SourceAlpha" operator="in" result="s2"/>
  <feComposite in="lit" in2="s2" operator="arithmetic" k1="0" k2="1" k3="1" k4="0" result="o"/>
  <feComposite in="o" in2="SourceAlpha" operator="in"/></filter>`;

const DEFS = `<defs>
${grad("gold", [[0, "#ffe9a0"], [0.3, "#f3bb45"], [0.62, "#c97f1c"], [1, "#8a4a0d"]])}
${grad("goldLt", [[0, "#fff6cf"], [0.5, "#f9d063"], [1, "#d38d22"]])}
${grad("goldDk", [[0, "#b97a24"], [1, "#5f330b"]])}
${grad("teal", [[0, "#6ff3e4"], [0.45, "#17a9a8"], [1, "#07505f"]])}
${grad("lapis", [[0, "#6fa4ff"], [0.45, "#2452c9"], [1, "#0d1f66"]])}
${grad("red", [[0, "#ff9a6b"], [0.45, "#d53b25"], [1, "#6d1010"]])}
${grad("stone", [[0, "#f3d8a4"], [0.55, "#cc9c5b"], [1, "#825326"]])}
${grad("skin", [[0, "#ffe7a8"], [0.55, "#eeb84a"], [1, "#a8661a"]])}
${grad("leaf", [[0, "#a6ec8c"], [0.5, "#3f9d55"], [1, "#12502f"]])}
${grad("petal", [[0, "#ffd9f1"], [0.5, "#e783c8"], [1, "#8a2f7c"]])}
${grad("petal2", [[0, "#f3f0ff"], [0.5, "#a9b8ff"], [1, "#4b4fb5"]])}
${grad("sand", [[0, "#ffe6a6"], [1, "#e19a35"]])}
${radial("sun", [[0, "#fffbe0"], [0.45, "#ffc63a"], [1, "#e4680f"]])}
${radial("ball", [[0, "#d6fffa"], [0.35, "#28c3c0"], [1, "#06434f"]])}
${radial("ruby", [[0, "#ffd9c7"], [0.35, "#e8412e"], [1, "#5f0b0f"]])}
${bevel("bv", 2.6, 5, 0.75)}${bevel("bvs", 1.3, 3, 0.6)}
<filter id="soft"><feGaussianBlur stdDeviation="3"/></filter>
${grad("green", [[0, "#b9f58a"], [0.45, "#35a84a"], [1, "#0d4d2c"]])}
${grad("purple", [[0, "#dcb3ff"], [0.45, "#7f3fd0"], [1, "#321063"]])}
${grad("fire", [[0, "#fff1a0"], [0.4, "#ff9b2b"], [1, "#c42a10"]])}
${grad("honey", [[0, "#ffe48a"], [0.45, "#f7a21b"], [1, "#a14e06"]])}
${grad("cream", [[0, "#fffdf2"], [0.6, "#f3dfb4"], [1, "#b98f55"]])}
${grad("wood", [[0, "#c98a4c"], [0.5, "#8a5226"], [1, "#4a2610"]])}
${grad("silver", [[0, "#ffffff"], [0.4, "#c3cde4"], [0.7, "#8490b4"], [1, "#454f77"]])}
${grad("rock", [[0, "#c9d2bd"], [0.5, "#7c8a76"], [1, "#39443a"]])}
${grad("night", [[0, "#5b6bd6"], [0.5, "#2a2f8c"], [1, "#0f1145"]])}
${radial("jade", [[0, "#e6ffd6"], [0.35, "#3dbb5c"], [1, "#0a4524"]])}
${radial("amethyst", [[0, "#f6e3ff"], [0.35, "#9a4ee6"], [1, "#2c0b5c"]])}
${radial("amber", [[0, "#fff6c9"], [0.4, "#ffab22"], [1, "#9a4300"]])}
</defs>`;

/** Shape with a dark edge under it and a bevelled face. */
const B = (inner, f = "bv") => `<g stroke="${DARK}" stroke-width="7" stroke-linejoin="round" stroke-linecap="round">${inner}</g><g filter="url(#${f})">${inner}</g>`;
const stud = (x, y, r = 4, fill = "url(#ball)") => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${DARK}" stroke-width="1.4"/><circle cx="${x - r * 0.3}" cy="${y - r * 0.35}" r="${r * 0.28}" fill="#fff" opacity=".85"/>`;

/** Cut gem: outer ring of facets around a flat table, lit from the top left. */
function gem(outer, k, base, cx = 100, cy = 100) {
  const inner = outer.map(([x, y]) => [cx + (x - cx) * k, cy + (y - cy) * k]);
  const shade = (t) => `rgb(${base.map((c) => Math.round(t > 0 ? c + (255 - c) * t : c * (1 + t))).join(",")})`;
  let s = "";
  outer.forEach((p, i) => {
    const q = outer[(i + 1) % outer.length];
    const a = Math.atan2((p[1] + q[1]) / 2 - cy, (p[0] + q[0]) / 2 - cx);
    const l = Math.cos(a - (-2.35));
    const mid = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
    const n = (i + 1) % outer.length;
    s += `<polygon points="${poly([p, mid, inner[i]])}" fill="${shade(l * 0.55 + 0.1)}"/><polygon points="${poly([mid, q, inner[n]])}" fill="${shade(l * 0.5 - 0.12)}"/><polygon points="${poly([mid, inner[n], inner[i]])}" fill="${shade(l * 0.42 + 0.02)}"/>`;
  });
  const hi = inner.map(([x, y]) => [cx + (x - cx) * 0.8 - 3, cy + (y - cy) * 0.8 - 4]);
  return `${s}<polygon points="${poly(inner)}" fill="${shade(0.18)}"/><polygon points="${poly(hi)}" fill="${shade(0.42)}" opacity=".7"/><polygon points="${poly([hi[0], hi[1], [cx, cy], hi[hi.length - 1]])}" fill="#fff" opacity=".38"/>`;
}
/** Card letter: coloured face, metal frame. */
const letter = (ch, face, frame = "gold") => {
  const t = (fill, stroke, w) => `<text x="100" y="163" text-anchor="middle" font-family="CinzelArt" font-weight="900" font-size="178" fill="${fill}" stroke="${stroke}" stroke-width="${w}" stroke-linejoin="round" paint-order="stroke">${ch}</text>`;
  const s = { J: 0.9, Q: 0.66, K: 0.86, A: 0.86 }[ch];
  const at = ch === "Q" ? "80 92" : "100 100";
  return `<g transform="translate(${at}) scale(${s}) translate(-100 -${ch === "Q" || ch === "J" ? 108 : 102})">${t(DARK, DARK, 27)}<g filter="url(#bv)">${t(`url(#${frame})`, `url(#${frame})`, 19)}</g>${t("#2d1608", "#2d1608", 4)}<g filter="url(#bvs)">${t(`url(#${face})`, "none", 0)}</g></g>`;
};
const letters = (face, frame) => ["J", "Q", "K", "A"].map((c) => letter(c, face, frame));

const ringTicks = (r, n, len = 7) => each(n, (i) => {
  const a = pt(r, (i * 360) / n), b = pt(r + len, (i * 360) / n);
  return `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="#6a3a0c" stroke-width="2.4"/>`;
});
const medal = (inside) => `${B('<circle cx="100" cy="100" r="86" fill="url(#gold)"/>')}${ringTicks(73, 36)}<circle cx="100" cy="100" r="70" fill="#4b2408"/><g filter="url(#bvs)"><circle cx="100" cy="100" r="67" fill="url(#lapis)"/></g>${inside}`;

const eye = (s = 1) => `<g transform="translate(100 100) scale(${s}) translate(-100 -100)">${B(`
  <path d="M22 78 Q98 26 178 74 L170 84 Q98 46 30 90 Z" fill="url(#goldLt)"/>
  <path d="M88 128 L98 126 Q98 158 74 174 Q86 150 88 128 Z" fill="url(#goldLt)"/>
  <path d="M112 126 Q136 164 168 158 Q180 154 176 144 Q170 136 162 144 Q168 146 162 150 Q142 150 124 122 Z" fill="url(#goldLt)"/>`, "bvs")}
  ${B('<path d="M24 106 Q98 52 176 104 Q100 156 24 106 Z" fill="url(#gold)"/>', "bvs")}
  <path d="M38 106 Q98 66 162 104 Q100 142 38 106 Z" fill="#fdf3da"/><path d="M38 106 Q98 66 162 104 Q98 80 38 106 Z" fill="#8a4a0d" opacity=".35"/>
  <circle cx="101" cy="103" r="21" fill="url(#ball)" stroke="${DARK}" stroke-width="2"/><circle cx="101" cy="103" r="9" fill="#0b1420"/><circle cx="94" cy="95" r="5" fill="#fff"/></g>`;

const rays = (n, r1, r2, fill, half) => each(n, (i) => `<polygon points="${poly([pt(r1, (i * 360) / n - half), pt(r2, (i * 360) / n), pt(r1, (i * 360) / n + half)])}" fill="url(#${fill})"/>`);


/** Framed scatter gem on any outline. */
const framedGem = (pts, base, k = 0.56, frame = "gold") => {
  const at = (f) => pts.map(([x, y]) => [100 + (x - 100) * f, 100 + (y - 100) * f]);
  return `${B(`<polygon points="${poly(pts)}" fill="url(#${frame})"/>`)}<polygon points="${poly(at(0.85))}" fill="${DARK}"/>${gem(at(0.82), k, base)}<path d="M68 66 L80 53 M66 79 L73 71" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".85"/>`;
};

/** Feature chest. `lock` is drawn over the clasp. */
const chest = (body, trim, studs, lock) => `${B(`<path d="M24 92 Q24 40 66 38 H134 Q176 40 176 92 Z" fill="url(#${body})"/>`)}${B(`<rect x="22" y="100" width="156" height="72" rx="7" fill="url(#${body})"/>`)}
  ${B(`<rect x="18" y="86" width="164" height="19" rx="5" fill="url(#${trim})"/><rect x="18" y="162" width="164" height="16" rx="5" fill="url(#${trim})"/><path d="M42 44 Q54 38 62 38 V88 H42 Z M138 38 Q150 38 158 44 V88 H138 Z M42 104 H62 V164 H42 Z M138 104 H158 V164 H138 Z" fill="url(#${trim})"/>`, "bvs")}
  ${B(`<circle cx="100" cy="102" r="27" fill="url(#${trim})"/>`)}${lock}${[52, 148].map((x) => stud(x, 60, 5, `url(#${studs})`) + stud(x, 134, 5, `url(#${studs})`)).join("")}<path d="M72 46 Q100 40 128 46" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".35" fill="none"/>`;

/** Feature hourglass. */
const timer = (frame, sand, studs, line) => `<path d="M58 36 Q58 78 92 100 Q58 122 58 164 H142 Q142 122 108 100 Q142 78 142 36 Z" fill="#e4f6ff" opacity=".55" stroke="${DARK}" stroke-width="5"/>
  <path d="M66 62 Q76 84 100 98 Q124 84 134 62 Q100 72 66 62 Z M64 160 Q74 132 100 126 Q126 132 136 160 Z" fill="url(#${sand})"/><path d="M100 96 V130" stroke="${line}" stroke-width="4"/>
  <path d="M66 44 Q68 72 86 86" stroke="#fff" stroke-width="6" stroke-linecap="round" fill="none" opacity=".8"/><path d="M70 152 Q72 132 84 120" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none" opacity=".6"/>
  ${B(`<path d="M46 32 Q34 66 46 100 Q34 134 46 168 M154 32 Q166 66 154 100 Q166 134 154 168" fill="none" stroke="url(#${frame})" stroke-width="12"/>`, "bvs")}
  ${B(`<path d="M34 16 Q100 4 166 16 L160 40 H40 Z M40 160 H160 L166 184 Q100 196 34 184 Z" fill="url(#${frame})"/>`)}${stud(100, 26, 8, `url(#${studs})`)}${stud(100, 174, 8, `url(#${studs})`)}`;

const coin = (inside, face = "goldLt") => `${B(`<circle cx="100" cy="100" r="84" fill="url(#gold)"/>`)}${ringTicks(71, 40)}<g filter="url(#bvs)"><circle cx="100" cy="100" r="67" fill="url(#${face})"/></g>${inside}`;
const starPts = (n, r1, r2, cx = 100, cy = 100, turn = 0) => Array.from({ length: n * 2 }, (_, i) => pt(i % 2 ? r2 : r1, (i * 180) / n + turn, cx, cy));
const shine = (d, w = 6, o = 0.45) => `<path d="${d}" stroke="#fff" stroke-width="${w}" stroke-linecap="round" fill="none" opacity="${o}"/>`;

const random = (seed) => { let a = seed; return () => ((a = (a * 16807) % 2147483647) / 2147483647); };
const dots = (n, r, x, y, w, h, color, size) => each(n, () => `<circle cx="${(x + r() * w).toFixed(0)}" cy="${(y + r() * h).toFixed(0)}" r="${(size * (0.4 + r())).toFixed(1)}" fill="${color}" opacity="${(0.3 + r() * 0.65).toFixed(2)}"/>`);
/** Clouds, film grain and dark corners shared by the covers. */
const SCENE = `<filter id="grain"><feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="2" seed="3"/><feColorMatrix values="0 0 0 0 .15  0 0 0 0 .1  0 0 0 0 .1  0 0 0 .5 -.12"/></filter>
  <filter id="mist" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency=".008 .035" numOctaves="4" seed="12"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  1.6 0 0 0 -.72"/></filter>
  <filter id="blur6"><feGaussianBlur stdDeviation="6"/></filter><filter id="blur2"><feGaussianBlur stdDeviation="1.6"/></filter>
  <radialGradient id="vig" cx=".5" cy=".5" r=".75"><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#060312" stop-opacity=".75"/></radialGradient>`;
const FINISH = `<rect width="320" height="320" filter="url(#grain)" opacity=".28"/><rect width="320" height="320" fill="url(#vig)"/>`;

export { DARK, DEFS, SCENE, FINISH, pt, poly, each, grad, radial, B, stud, gem, letters, framedGem, chest, timer, coin, medal, eye, rays, ringTicks, starPts, shine, random, dots };
