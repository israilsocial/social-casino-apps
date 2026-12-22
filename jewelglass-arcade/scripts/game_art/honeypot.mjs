// Honeypot Row: golden honey pots and bees.
import { DARK, DEFS, SCENE, FINISH, pt, poly, each, grad, radial, B, stud, letters, framedGem, chest, timer, rays, shine, random, dots } from "./kit.mjs";

const hex = (x, y, s) => Array.from({ length: 6 }, (_, i) => pt(s, i * 60, x, y));
const bee = (queen) => `${B('<path d="M92 82 Q34 14 14 52 Q8 92 84 100 Z M108 82 Q166 14 186 52 Q192 92 116 100 Z" fill="#dff4ff"/><path d="M88 100 Q34 96 34 124 Q46 146 88 116 Z M112 100 Q166 96 166 124 Q154 146 112 116 Z" fill="#c4e6fa"/>', "bvs")}<path d="M84 90 Q48 60 26 58 M116 90 Q152 60 174 58" stroke="#86b9d8" stroke-width="2.4" fill="none"/>${B('<ellipse cx="100" cy="126" rx="33" ry="56" fill="url(#honey)"/>')}<clipPath id="bc"><ellipse cx="100" cy="126" rx="33" ry="56"/></clipPath><g clip-path="url(#bc)" fill="#33200f">${[104, 128, 152].map((y) => `<path d="M60 ${y} Q100 ${y + 12} 140 ${y} V${y + 11} Q100 ${y + 23} 60 ${y + 11} Z"/>`).join("")}</g>${B('<path d="M88 40 Q78 20 66 22 M112 40 Q122 20 134 22" stroke="#33200f" stroke-width="6" fill="none"/>', "bvs")}${B('<circle cx="100" cy="62" r="27" fill="url(#honey)"/>')}${[89, 111].map((x) => `<ellipse cx="${x}" cy="62" rx="7.5" ry="10" fill="#1c1008"/><circle cx="${x - 2}" cy="58" r="3" fill="#fff"/>`).join("")}<path d="M91 77 Q100 84 109 77" stroke="#5a2a08" stroke-width="3" fill="none" stroke-linecap="round"/>${shine("M80 112 Q76 134 84 154", 6, 0.5)}${queen ? `${B('<path d="M72 40 L66 8 L86 24 L100 2 L114 24 L134 8 L128 40 Z" fill="url(#goldLt)"/>', "bvs")}${stud(100, 28, 6, "url(#ruby)")}${stud(83, 32, 4)}${stud(117, 32, 4)}` : ""}`;
const pot = (body, trim, badge) => `${B(`<path d="M46 62 Q14 104 34 146 Q48 184 100 186 Q152 184 166 146 Q186 104 154 62 Z" fill="url(#${body})"/>`)}${B(`<rect x="38" y="40" width="124" height="26" rx="12" fill="url(#${trim})"/>`)}${B('<path d="M46 44 Q100 22 154 44 Q158 56 148 60 Q148 92 138 92 Q129 92 129 66 Q118 62 114 74 Q114 116 103 116 Q92 116 92 72 Q84 62 76 70 Q74 84 66 84 Q58 82 58 62 Q44 58 46 44 Z" fill="url(#honey)"/>')}${shine("M64 42 Q90 32 120 36", 5, 0.75)}${shine("M42 92 Q34 118 44 142", 7, 0.4)}${badge}`;
const badge = (fill) => `${B(`<polygon points="${poly(hex(100, 146, 24))}" fill="url(#goldLt)"/>`, "bvs")}<polygon points="${poly(hex(100, 146, 15))}" fill="url(#${fill})" stroke="${DARK}" stroke-width="2"/>`;
const drop = `${B('<path d="M100 10 Q154 84 154 124 Q152 180 100 182 Q48 180 46 124 Q46 84 100 10 Z" fill="url(#honey)"/>')}<path d="M100 44 Q136 96 136 126 Q134 162 100 164 Q66 162 64 126 Q64 96 100 44 Z" fill="url(#amber)" opacity=".75"/>${shine("M72 118 Q74 98 88 80", 9, 0.8)}`;

const symbols = [
  ...letters("honey", "wood"),
  // 4 honeycomb
  `${B([[100, 100], [100, 38], [153, 69], [153, 131], [100, 162], [47, 131], [47, 69]].map(([x, y]) => `<polygon points="${poly(hex(x, y, 35))}" fill="url(#gold)"/>`).join(""))}${[[100, 100, 1], [100, 38, 1], [153, 69, 0], [153, 131, 1], [100, 162, 1], [47, 131, 0], [47, 69, 1]].map(([x, y, f]) => `<polygon points="${poly(hex(x, y, 25))}" fill="${f ? "url(#amber)" : "#6a3206"}" stroke="${DARK}" stroke-width="2"/>${f ? `<ellipse cx="${x - 8}" cy="${y - 10}" rx="7" ry="4" fill="#fff" opacity=".7" transform="rotate(-30 ${x - 8} ${y - 10})"/>` : ""}`).join("")}`,
  // 5 meadow flower
  `${B('<path d="M100 120 Q92 156 104 190" stroke="#3f9d55" stroke-width="9" fill="none"/><path d="M100 166 Q62 176 40 150 Q76 138 100 166 Q124 138 160 150 Q138 176 100 166 Z" fill="url(#leaf)"/>', "bvs")}${B(each(12, (i) => `<path transform="rotate(${i * 30} 100 84)" d="M100 84 Q82 46 100 12 Q118 46 100 84 Z" fill="url(#${i % 2 ? "petal2" : "purple"})"/>`), "bvs")}${B('<circle cx="100" cy="84" r="24" fill="url(#sun)"/>')}${each(12, (i) => { const q = pt(14, i * 30, 100, 84); return `<circle cx="${q[0]}" cy="${q[1]}" r="2.6" fill="#8a4a0d"/>`; })}`,
  // 6 honey dipper
  `<g transform="rotate(38 100 100)">${B('<rect x="92" y="4" width="16" height="104" rx="8" fill="url(#wood)"/>')}${B(each(5, (i) => `<rect x="${[74, 66, 62, 66, 76][i]}" y="${92 + i * 17}" width="${[52, 68, 76, 68, 48][i]}" height="12" rx="6" fill="url(#wood)"/>`))}${B('<path d="M72 100 Q100 88 130 104 Q138 128 134 152 Q128 190 116 176 Q112 160 104 172 Q98 204 88 184 Q86 160 74 154 Q60 128 72 100 Z" fill="url(#honey)" opacity=".94"/>')}${each(4, (i) => `<path d="M${72 - (i % 3) * 3} ${112 + i * 15} Q100 ${120 + i * 15} ${130 + (i % 3) * 2} ${112 + i * 15}" stroke="#a14e06" stroke-width="3" fill="none" opacity=".6"/>`)}${shine("M80 114 Q74 130 80 144", 6, 0.75)}</g>`,
  // 7 busy bee
  bee(false),
  // 8 clay, 9 silver, 10 golden honeypot
  pot("wood", "cream", badge("amber")),
  pot("lapis", "silver", badge("ball")),
  pot("gold", "goldLt", badge("ruby")),
  // 11 queen bee
  `${B(rays(16, 74, 97, "goldLt", 9), "bvs")}${B('<circle cx="100" cy="100" r="80" fill="url(#gold)"/>')}<g filter="url(#bvs)"><circle cx="100" cy="100" r="68" fill="url(#purple)"/></g><g transform="translate(100 104) scale(.68) translate(-100 -92)">${bee(true)}</g>`,
  // 12 sun honey drop (wild)
  `${B(rays(12, 62, 98, "gold", 11), "bvs")}${B('<circle cx="100" cy="100" r="70" fill="url(#goldLt)"/>')}<circle cx="100" cy="100" r="59" fill="#5a2a06"/><g transform="translate(100 98) scale(.56) translate(-100 -98)">${drop}</g>`,
  // 13 amber gem (scatter)
  framedGem(hex(100, 100, 96), [255, 160, 30]),
  // 14 beekeeper's chest
  chest("wood", "goldLt", "amber", `<polygon points="${poly(hex(100, 102, 17))}" fill="url(#amber)" stroke="${DARK}" stroke-width="2"/>`),
  // 15 honey timer
  timer("wood", "honey", "amber", "#ffb52e"),
];

const r = random(23);
const flower = (x, y, s, c) => `<g transform="translate(${x.toFixed(0)} ${y.toFixed(0)}) scale(${s.toFixed(2)})"><path d="M0 0 Q3 18 0 40" stroke="#2f7a3a" stroke-width="3" fill="none"/>${each(8, (i) => `<ellipse transform="rotate(${i * 45})" cx="0" cy="-9" rx="4" ry="8" fill="${c}"/>`)}<circle r="5" fill="#ffd23c"/></g>`;
const cover = `${DEFS}<defs>${SCENE}${grad("sky", [[0, "#ffcf6b"], [0.45, "#ffe9b0"], [1, "#fff7d8"]])}${radial("glow", [[0, "#fffbe2"], [0.4, "#ffe28acc"], [1, "#ffc84a00"]], 'cx=".5" cy=".5" r=".5"')}${grad("hill", [[0, "#b7d85a"], [1, "#4a8a35"]])}${grad("hill2", [[0, "#7db548"], [1, "#1f5a2c"]])}</defs>
  <rect width="320" height="320" fill="url(#sky)"/><g opacity=".34">${each(9, (i) => each(8, (k) => `<polygon points="${poly(hex(k * 44 + (i % 2) * 22, i * 38 - 6, 23))}" fill="${(i * 3 + k * 5) % 4 ? "none" : "#f7a21b"}" stroke="#e08a12" stroke-width="3"/>`))}</g><circle cx="160" cy="130" r="170" fill="url(#glow)"/>
  <path d="M0 214 Q90 170 180 206 T320 190 V320 H0 Z" fill="url(#hill)"/><path d="M0 248 Q90 214 170 244 T320 232 V320 H0 Z" fill="url(#hill2)"/>${each(24, () => flower(r() * 320, 226 + r() * 40, 0.35 + r() * 0.4, ["#c78bff", "#ffffff", "#ff9ccf", "#8fb4ff"][Math.floor(r() * 4)]))}
  <ellipse cx="160" cy="280" rx="146" ry="16" fill="#123c1e" opacity=".5" filter="url(#blur2)"/><g transform="translate(8 154) scale(.6)">${symbols[8]}</g><g transform="translate(192 154) scale(.6)">${symbols[9]}</g><g transform="translate(70 92) scale(.94)">${symbols[10]}</g>
  <g transform="translate(16 40) rotate(-16 40 40) scale(.4)">${bee(false)}</g><g transform="translate(228 28) rotate(18 40 40) scale(.36)">${bee(false)}</g><g transform="translate(128 16) scale(.3)">${bee(true)}</g>
  <path d="M0 296 Q80 276 160 294 T320 288 V320 H0 Z" fill="#174a26"/>${each(12, () => flower(r() * 320, 282 + r() * 22, 0.6 + r() * 0.5, ["#c78bff", "#ffffff", "#ff9ccf"][Math.floor(r() * 3)]))}${dots(40, r, 10, 60, 300, 200, "#fff6c4", 1.8)}${FINISH}`;

export default { symbols, cover };
