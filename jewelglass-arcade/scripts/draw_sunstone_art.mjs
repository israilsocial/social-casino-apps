// Draws the Sunstone Sands artwork (16 symbols and a cover) from code, as PNG.
// Usage: node scripts/draw_sunstone_art.mjs <output-folder>
// Convert the PNG files to WebP afterwards. Needs Playwright.
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const APP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const { chromium } = createRequire(path.join(APP, "..", "vfx-studio", "package.json"))("playwright");
const OUT = process.argv[2];
if (!OUT) throw new Error("Give an output folder.");
fs.mkdirSync(OUT, { recursive: true });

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
// Both wings share one filter, so the light comes from the same side.
const wings = B(each(6, (i) => {
  const d = `M ${70 - i * 2} ${88 + i * 6} Q ${36 - i} ${62 + i * 9} ${6 + i * 7} ${66 + i * 13} Q ${32 + i * 4} ${92 + i * 9} ${72 - i} ${99 + i * 6} Z`;
  const fill = ["goldLt", "teal", "goldLt", "lapis", "goldLt", "teal"][i];
  return `<path d="${d}" fill="url(#${fill})"/><path transform="translate(200 0) scale(-1 1)" d="${d}" fill="url(#${fill})"/>`;
}), "bvs");

const letter = (ch) => {
  const t = (fill, stroke, w) => `<text x="100" y="163" text-anchor="middle" font-family="CinzelArt" font-weight="900" font-size="178" fill="${fill}" stroke="${stroke}" stroke-width="${w}" stroke-linejoin="round" paint-order="stroke">${ch}</text>`;
  const s = { J: 0.9, Q: 0.66, K: 0.86, A: 0.86 }[ch];
  return `<g transform="translate(${ch === "Q" ? 80 : 100} ${ch === "Q" ? 92 : 100}) scale(${s}) translate(-100 -${ch === "Q" || ch === "J" ? 108 : 102})">${t(DARK, DARK, 27)}<g filter="url(#bv)">${t("url(#gold)", "url(#gold)", 19)}</g>${t("#4b2408", "#4b2408", 4)}<g filter="url(#bvs)">${t("url(#teal)", "none", 0)}</g></g>`;
};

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

const SYMBOLS = [
  letter("J"), letter("Q"), letter("K"), letter("A"),
  // 4 clay urn
  `${B('<path d="M66 54 Q34 62 40 96 Q44 108 58 108 M134 54 Q166 62 160 96 Q156 108 142 108" fill="none" stroke="#e0a13a" stroke-width="10"/>', "bvs")}
   ${B('<path d="M74 34 H126 L120 58 Q166 82 150 132 Q142 162 122 172 H78 Q58 162 50 132 Q34 82 80 58 Z" fill="url(#red)"/>')}
   ${B('<rect x="66" y="22" width="68" height="17" rx="8" fill="url(#goldLt)"/><rect x="70" y="166" width="60" height="15" rx="7" fill="url(#goldLt)"/><path d="M47 98 Q100 114 153 98 L153 112 Q100 128 48 112 Z" fill="url(#goldLt)"/>', "bvs")}
   ${each(7, (i) => `<path d="M${57 + i * 13} ${138 + (i % 2) * 2} l6.5 -11 l6.5 11 Z" fill="#ffd772" stroke="${DARK}" stroke-width="1"/>`)}${stud(100, 81, 9)}<path d="M66 78 Q56 96 58 120" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none" opacity=".4"/>`,
  // 5 lotus
  `<g transform="translate(100 104) scale(.86) translate(-100 -104)">${B('<path d="M100 118 Q92 158 104 186" fill="none" stroke="#3f9d55" stroke-width="9"/><path d="M100 160 Q58 172 34 148 Q70 134 100 156 Q132 134 168 148 Q142 172 100 160 Z" fill="url(#leaf)"/>', "bvs")}
   ${B([[-74, "petal"], [74, "petal"], [-50, "petal2"], [50, "petal2"], [-25, "petal"], [25, "petal"], [0, "petal2"]].map(([a, f]) => `<path transform="rotate(${a} 100 134)" d="M100 134 Q70 82 100 22 Q130 82 100 134 Z" fill="url(#${f})"/>`).join(""), "bvs")}
   ${B('<path d="M70 126 Q100 104 130 126 Q124 146 100 146 Q76 146 70 126 Z" fill="url(#goldLt)"/>', "bvs")}${stud(100, 128, 7, "url(#ruby)")}</g>`,
  // 6 ankh
  `${B('<path fill-rule="evenodd" d="M100 12 C142 12 148 62 116 90 H166 V116 H115 L121 188 H79 L85 116 H34 V90 H84 C52 62 58 12 100 12 Z M100 34 C78 34 82 66 100 82 C118 66 122 34 100 34 Z" fill="url(#gold)"/>')}
   <path d="M93 122 H107 L110 178 H90 Z" fill="#4b2408"/><g filter="url(#bvs)"><path d="M95 124 H105 L108 176 H92 Z" fill="url(#teal)"/></g>${stud(50, 103, 6, "url(#ruby)")}${stud(150, 103, 6, "url(#ruby)")}${stud(100, 103, 9)}`,
  // 7 pyramid medallion
  medal(`<circle cx="100" cy="70" r="17" fill="url(#sun)"/>${each(12, (i) => { const a = pt(21, i * 30, 100, 70), b = pt(27, i * 30, 100, 70); return `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="#ffd45c" stroke-width="2.6" stroke-linecap="round"/>`; })}
   <clipPath id="mc"><circle cx="100" cy="100" r="66"/></clipPath><g clip-path="url(#mc)"><path d="M100 72 L152 142 H48 Z" fill="${DARK}"/><path d="M100 76 L54 140 H108 Z" fill="#ffd987"/><path d="M100 76 L146 140 H108 Z" fill="#a8631f"/>${each(5, (i) => `<path d="M${91 - i * 9} ${89 + i * 12} H${101.5 + i * 1.5}" stroke="#b9772b" stroke-width="1.6"/>`)}<path d="M20 146 Q70 128 110 142 T190 138 V180 H20 Z" fill="url(#sand)"/><path d="M20 158 Q80 142 120 156 T190 154 V180 H20 Z" fill="#c77b26"/></g>`),
  // 8 desert eye
  eye(1.05),
  // 9 scarab
  `${B(each(3, (i) => `<path d="M62 ${88 + i * 26} Q${34 - i * 3} ${74 + i * 26} ${22 + i * 4} ${56 + i * 48}" fill="none" stroke="#c97f1c" stroke-width="9"/><path d="M138 ${88 + i * 26} Q${166 + i * 3} ${74 + i * 26} ${178 - i * 4} ${56 + i * 48}" fill="none" stroke="#c97f1c" stroke-width="9"/>`), "bvs")}
   ${B('<path d="M76 50 Q72 22 100 22 Q128 22 124 50 Z" fill="url(#gold)"/><path d="M52 82 Q54 46 100 46 Q146 46 148 82 Z" fill="url(#lapis)"/>')}
   ${B('<path d="M98 84 H48 Q36 152 96 184 Z" fill="url(#teal)"/><path d="M102 84 H152 Q164 152 104 184 Z" fill="url(#teal)"/>')}
   ${B('<path d="M44 78 H156 V89 H44 Z" fill="url(#goldLt)"/>', "bvs")}
   ${each(3, (i) => `<path d="M${90 - i * 13} 94 Q${82 - i * 15} 134 ${90 - i * 4} ${168 - i * 12}" stroke="#053b46" stroke-width="2" fill="none" opacity=".6"/><path d="M${110 + i * 13} 94 Q${118 + i * 15} 134 ${110 + i * 4} ${168 - i * 12}" stroke="#053b46" stroke-width="2" fill="none" opacity=".6"/>`)}
   ${stud(88, 34, 4, "url(#ruby)")}${stud(112, 34, 4, "url(#ruby)")}${stud(100, 66, 9, "url(#sun)")}<path d="M62 98 Q56 124 66 144" stroke="#fff" stroke-width="6" stroke-linecap="round" fill="none" opacity=".45"/>`,
  // 10 crook and fan
  `<g transform="rotate(38 100 100)">${B(`<path d="M92 192 V66 Q92 26 122 26 Q150 28 146 56 Q142 72 128 66" fill="none" stroke="#edb03f" stroke-width="14"/>`)}${each(6, (i) => `<rect x="84" y="${84 + i * 17}" width="16" height="7" rx="2" fill="${i % 2 ? "#d53b25" : "#2452c9"}" stroke="${DARK}" stroke-width="1.4"/>`)}</g>
   <g transform="rotate(-38 100 100)">${B(`${each(7, (i) => `<path transform="rotate(${-54 + i * 18} 100 76)" d="M100 76 Q86 40 100 4 Q114 40 100 76 Z" fill="url(#${i % 2 ? "lapis" : "teal"})"/>`)}<path d="M66 82 Q100 48 134 82 Z" fill="url(#goldLt)"/>`, "bvs")}${B('<rect x="94" y="80" width="13" height="112" rx="6" fill="url(#gold)"/>', "bvs")}${stud(100, 74, 6, "url(#ruby)")}</g>`,
  // 11 golden pharaoh
  `${B('<path d="M100 14 Q160 14 162 74 L180 158 Q150 176 134 160 L130 116 H70 L66 160 Q50 176 20 158 L38 74 Q40 14 100 14 Z" fill="url(#gold)"/>')}
   <clipPath id="nm"><path d="M100 14 Q160 14 162 74 L180 158 Q150 176 134 160 L130 116 H70 L66 160 Q50 176 20 158 L38 74 Q40 14 100 14 Z"/></clipPath>
   <g clip-path="url(#nm)" stroke="#1d43ad" stroke-width="7" fill="none" opacity=".95">${each(7, (i) => `<path d="M${34 - i * 3} ${76 + i * 14} L${68} ${86 + i * 13}"/><path d="M${166 + i * 3} ${76 + i * 14} L132 ${86 + i * 13}"/>`)}${each(4, (i) => `<path d="M${62 - i * 9} ${28 + i * 13} Q100 ${6 + i * 12} ${138 + i * 9} ${28 + i * 13}"/>`)}</g>
   ${B('<path d="M62 70 Q100 52 138 70 Q142 128 100 148 Q58 128 62 70 Z" fill="url(#skin)"/>')}
   ${B('<path d="M58 62 Q100 42 142 62 L141 75 Q100 56 59 75 Z" fill="url(#goldLt)"/>', "bvs")}
   <path d="M70 92 Q81 84 93 92 Q81 100 70 92 Z M107 92 Q119 84 130 92 Q119 100 107 92 Z" fill="#fff8e6" stroke="#14204f" stroke-width="3.4" stroke-linejoin="round"/><circle cx="82" cy="92" r="4" fill="#14204f"/><circle cx="118" cy="92" r="4" fill="#14204f"/>
   <path d="M67 83 Q81 74 94 82 M106 82 Q119 74 133 83 M70 93 L61 97 M130 93 L139 97" stroke="#14204f" stroke-width="3.6" stroke-linecap="round" fill="none"/><path d="M98 92 L94 113 Q100 117 106 113 L102 92" fill="#c98526" opacity=".65"/><path d="M87 125 Q100 120 113 125 Q100 134 87 125 Z" fill="#a04a26"/>
   ${B('<path d="M92 146 H108 L112 188 Q100 194 88 188 Z" fill="url(#lapis)"/>', "bvs")}${each(3, (i) => `<path d="M90 ${156 + i * 10} H110" stroke="#ffd772" stroke-width="2.6"/>`)}
   ${B('<path d="M90 56 Q84 26 100 18 Q116 26 110 56 Z" fill="url(#goldLt)"/>', "bvs")}${stud(100, 38, 6, "url(#ruby)")}`,
  // 12 winged sun (wild)
  `${wings}${B(rays(12, 38, 60, "goldLt", 10), "bvs")}${B('<circle cx="100" cy="100" r="43" fill="url(#gold)"/>')}<circle cx="100" cy="100" r="34" fill="#4b2408"/><circle cx="100" cy="100" r="32" fill="url(#sun)"/><ellipse cx="89" cy="86" rx="12" ry="7" fill="#fff" opacity=".7" transform="rotate(-35 89 86)"/>`,
  // 13 oasis gem (scatter)
  `${B(`<polygon points="${poly([[100, 6], [160, 46], [160, 154], [100, 194], [40, 154], [40, 46]])}" fill="url(#gold)"/>`)}<polygon points="${poly([[100, 20], [148, 53], [148, 147], [100, 180], [52, 147], [52, 53]])}" fill="${DARK}"/>${gem([[100, 23], [146, 54], [146, 146], [100, 177], [54, 146], [54, 54]], 0.56, [22, 190, 190])}<path d="M68 64 L82 50 M66 78 L74 70" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".85"/>`,
  // 14 tomb chest
  `${B('<path d="M24 92 Q24 40 66 38 H134 Q176 40 176 92 Z" fill="url(#lapis)"/>')}
   ${B('<rect x="22" y="100" width="156" height="72" rx="7" fill="url(#lapis)"/>')}
   ${B('<rect x="18" y="86" width="164" height="19" rx="5" fill="url(#goldLt)"/><rect x="18" y="162" width="164" height="16" rx="5" fill="url(#gold)"/><path d="M42 44 Q54 38 62 38 V88 H42 Z M138 38 Q150 38 158 44 V88 H138 Z M42 104 H62 V164 H42 Z M138 104 H158 V164 H138 Z" fill="url(#gold)"/>', "bvs")}
   ${B('<circle cx="100" cy="102" r="25" fill="url(#gold)"/>')}<circle cx="100" cy="102" r="17" fill="url(#ball)" stroke="${DARK}" stroke-width="2"/><ellipse cx="94" cy="95" rx="6" ry="4" fill="#fff" opacity=".8"/>
   ${[52, 148].map((x) => stud(x, 60, 5, "url(#ruby)") + stud(x, 134, 5, "url(#ruby)")).join("")}<path d="M72 46 Q100 40 128 46" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".35" fill="none"/>${each(3, (i) => `<path d="M${74 + i * 22} 152 l5 -10 l5 10 Z" fill="#ffd772"/>`)}`,
  // 15 sand timer
  `<path d="M58 36 Q58 78 92 100 Q58 122 58 164 H142 Q142 122 108 100 Q142 78 142 36 Z" fill="#d8f7ff" opacity=".55" stroke="${DARK}" stroke-width="5"/>
   <path d="M66 62 Q76 84 100 98 Q124 84 134 62 Q100 72 66 62 Z" fill="url(#sand)"/><path d="M64 160 Q74 132 100 126 Q126 132 136 160 Z" fill="url(#sand)"/><path d="M100 96 V130" stroke="#ffd467" stroke-width="4"/>
   <path d="M66 44 Q68 72 86 86" stroke="#fff" stroke-width="6" stroke-linecap="round" fill="none" opacity=".8"/><path d="M70 152 Q72 132 84 120" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none" opacity=".6"/>
   ${B('<rect x="40" y="30" width="12" height="140" rx="5" fill="url(#gold)"/><rect x="148" y="30" width="12" height="140" rx="5" fill="url(#gold)"/>', "bvs")}
   ${B('<path d="M32 14 H168 L160 40 H40 Z" fill="url(#gold)"/><path d="M40 160 H160 L168 186 H32 Z" fill="url(#gold)"/>')}${stud(100, 27, 7)}${stud(100, 173, 7)}${[60, 140].map((x) => stud(x, 27, 4, "url(#ruby)") + stud(x, 173, 4, "url(#ruby)")).join("")}`,
];

const rand = (() => { let a = 77; return () => ((a = (a * 16807) % 2147483647) / 2147483647); })();
const pyramid = (x, y, w, h, l, d) => `<polygon points="${x},${y - h} ${x - w},${y} ${x + w * 0.24},${y}" fill="${l}"/><polygon points="${x},${y - h} ${x + w * 0.24},${y} ${x + w},${y}" fill="${d}"/>${each(9, (i) => { const k = (i + 1) / 10; return `<path d="M${x - w * k} ${y - h * (1 - k)} L${x + w * 0.24 * k} ${y - h * (1 - k)} L${x + w * k} ${y - h * (1 - k)}" stroke="#7d3f1b" stroke-width="1.1" opacity=".32" fill="none"/>`; })}`;
const pillar = (x) => `<g filter="url(#bvs)"><rect x="${x}" y="168" width="34" height="132" fill="url(#stone)"/><path d="M${x - 7} 168 L${x + 41} 168 L${x + 34} 146 H${x} Z" fill="url(#gold)"/><rect x="${x - 6}" y="292" width="46" height="13" fill="url(#stone)"/><rect x="${x}" y="184" width="34" height="8" fill="url(#lapis)"/><rect x="${x}" y="196" width="34" height="4" fill="url(#teal)"/><rect x="${x}" y="272" width="34" height="8" fill="url(#lapis)"/></g>${each(5, (i) => `<path d="M${x + 10} ${212 + i * 11} h${8 + (i % 3) * 3} m-5 0 v6" stroke="#6f4218" stroke-width="2" fill="none" opacity=".7"/>`)}`;
const palm = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0 Q-9 -46 5 -88" stroke="#24120c" stroke-width="8" fill="none"/>${each(9, (i) => `<path transform="translate(5 -88) rotate(${-112 + i * 28})" d="M0 0 Q26 -26 62 2 Q28 -10 0 0" fill="${i % 2 ? "#1c2a1d" : "#2c4527"}"/>`)}</g>`;

const COVER = `${DEFS}<defs>${grad("sky", [[0, "#1b1147"], [0.32, "#6b2a68"], [0.58, "#e8733f"], [0.78, "#ffc96b"]])}${radial("halo", [[0, "#fff8d2"], [0.18, "#ffe08a"], [0.5, "#ffab4588"], [1, "#ffab4500"]], 'cx=".5" cy=".5" r=".5"')}${grad("dune", [[0, "#f0a950"], [1, "#8c431c"]])}${grad("dune2", [[0, "#b8602a"], [1, "#3c1a1b"]])}${grad("door", [[0, "#fff6c4"], [0.4, "#ffc748"], [1, "#e06a16"]])}${grad("beam", [[0, "#ffe9a000"], [1, "#ffe9a0bb"]])}
  <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="2" seed="3"/><feColorMatrix values="0 0 0 0 .2  0 0 0 0 .1  0 0 0 0 .05  0 0 0 .5 -.12"/></filter>
  <filter id="cloud" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency=".008 .04" numOctaves="4" seed="9"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 .7  0 0 0 0 .5  1.6 0 0 0 -.72"/></filter>
  <radialGradient id="vig" cx=".5" cy=".5" r=".75"><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#0d0420" stop-opacity=".7"/></radialGradient></defs>
  <rect width="320" height="320" fill="url(#sky)"/>${each(46, () => `<circle cx="${(rand() * 320).toFixed(0)}" cy="${(rand() * 92).toFixed(0)}" r="${(0.4 + rand() * 0.9).toFixed(1)}" fill="#fff" opacity="${(0.3 + rand() * 0.6).toFixed(2)}"/>`)}
  <rect width="320" height="190" filter="url(#cloud)" opacity=".6"/><circle cx="160" cy="132" r="135" fill="url(#halo)"/><circle cx="160" cy="116" r="37" fill="url(#sun)"/>
  ${pyramid(62, 226, 92, 104, "#e58d47", "#7a3630")}${pyramid(262, 226, 82, 88, "#d97b42", "#6b2d30")}
  <path d="M0 214 Q70 194 160 212 T320 204 V320 H0 Z" fill="url(#dune)"/>
  <g filter="url(#bv)"><path d="M96 300 L108 142 H212 L224 300 Z" fill="url(#stone)"/><path d="M98 146 L104 124 H216 L222 146 Z" fill="url(#gold)"/></g>
  <path d="M130 300 V198 Q160 176 190 198 V300 Z" fill="#3a1d08"/><path d="M136 300 V203 Q160 184 184 203 V300 Z" fill="url(#door)"/><path d="M136 300 V203 Q160 184 184 203 V300 Z" fill="#fff" opacity=".25" filter="url(#soft)"/>
  <g transform="translate(118 116) scale(.42)">${SYMBOLS[12]}</g>${pillar(88)}${pillar(198)}
  <path d="M0 286 Q84 262 150 298 L128 320 H0 Z" fill="url(#dune2)"/><path d="M320 280 Q242 262 172 298 L196 320 H320 Z" fill="url(#dune2)"/><polygon points="138,298 182,298 208,320 112,320" fill="#ffc45c" opacity=".85"/>${each(3, (i) => `<path d="M${136 - i * 9} ${302 + i * 7} H${184 + i * 9}" stroke="#9c5420" stroke-width="1.6"/>`)}
  ${palm(34, 300, 1.05)}${palm(290, 296, 0.88)}
  ${each(34, () => `<circle cx="${(90 + rand() * 140).toFixed(0)}" cy="${(180 + rand() * 120).toFixed(0)}" r="${(0.6 + rand() * 1.2).toFixed(1)}" fill="#ffe9a0" opacity="${(0.3 + rand() * 0.6).toFixed(2)}"/>`)}
  <rect width="320" height="320" filter="url(#grain)" opacity=".28"/><rect width="320" height="320" fill="url(#vig)"/>`;

const font = fs.readFileSync(path.join(APP, "assets/game/assets/cinzel.ttf")).toString("base64");
const browser = await chromium.launch();
const page = await browser.newPage({ deviceScaleFactor: 2 });
async function shot(svg, view, px, file) {
  await page.setViewportSize({ width: px, height: px });
  await page.setContent(`<style>@font-face{font-family:CinzelArt;font-weight:400 900;src:url(data:font/ttf;base64,${font})}body{margin:0}svg{display:block}</style><svg xmlns="http://www.w3.org/2000/svg" width="${px}" height="${px}" viewBox="${view}">${svg}</svg>`);
  await page.evaluate(() => document.fonts.load("900 20px CinzelArt", "JQKA"));
  await page.screenshot({ path: path.join(OUT, file), omitBackground: true });
}
for (const [i, s] of SYMBOLS.entries()) await shot(DEFS + s, "0 0 200 200", 200, `symbol-${i}.png`);
await shot(COVER, "0 0 320 320", 320, "cover.png");
await browser.close();
