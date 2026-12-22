// Starlit Grimoire: a wizard's study at night.
import { DARK, DEFS, SCENE, FINISH, pt, poly, each, grad, radial, B, stud, letters, framedGem, chest, timer, rays, starPts, shine, random, dots } from "./kit.mjs";

const star = (r1, r2, fill, x = 100, y = 100, n = 5) => B(`<polygon points="${poly(starPts(n, r1, r2, x, y))}" fill="url(#${fill})"/>`, r1 > 30 ? "bv" : "bvs");
const moon = (x, y, s, f = "goldLt") => `<g transform="translate(${x} ${y}) scale(${s})">${B(`<path d="M14 -40 A42 42 0 1 0 14 40 A32 32 0 1 1 14 -40 Z" fill="url(#${f})"/>`, "bvs")}</g>`;
const candleFire = '<ellipse cx="100" cy="40" rx="30" ry="34" fill="#ffd45c" opacity=".28"/><path d="M100 8 Q122 38 112 54 Q100 64 88 54 Q78 38 100 8 Z" fill="url(#fire)" stroke="#8a2a08" stroke-width="2.4"/><path d="M100 28 Q109 44 104 52 Q100 56 96 52 Q91 44 100 28 Z" fill="#fffbe0"/>';
const flask = (body, liquid) => `${B('<path d="M80 18 H120 V72 L164 146 Q172 184 136 186 H64 Q28 184 36 146 L80 72 Z" fill="#cfe4ff"/>', "bvs")}<path d="M63 114 H137 L157 148 Q163 177 134 179 H66 Q37 177 43 148 Z" fill="url(#${liquid})"/><ellipse cx="100" cy="114" rx="37" ry="7" fill="#fff" opacity=".4"/>${[[78, 150, 8], [112, 160, 6], [126, 138, 5], [94, 134, 4], [100, 100, 4], [92, 86, 3]].map(([x, y, q]) => `<circle cx="${x}" cy="${y}" r="${q}" fill="#fff" opacity=".6"/>`).join("")}${B(`<rect x="72" y="50" width="56" height="13" rx="6" fill="url(#${body})"/>`, "bvs")}${B('<rect x="80" y="4" width="40" height="22" rx="6" fill="url(#wood)"/>', "bvs")}${shine("M60 138 Q52 150 54 164", 6, 0.75)}`;
const book = `${B('<path d="M30 26 Q30 14 44 14 H160 V178 H44 Q30 178 30 166 Z" fill="url(#purple)"/>')}${B('<path d="M36 168 H166 V188 H46 Q32 186 36 168 Z" fill="url(#cream)"/>', "bvs")}<path d="M42 175 H164 M44 181 H164" stroke="#a98452" stroke-width="1.6"/><path d="M50 16 V168" stroke="#200a44" stroke-width="5" opacity=".6"/>
  ${B('<path d="M136 14 H160 V40 Z M136 178 H160 V152 Z M60 14 H86 L60 40 Z M60 178 H86 L60 152 Z" fill="url(#goldLt)"/>', "bvs")}${B('<path fill-rule="evenodd" d="M108 48 A48 48 0 1 0 108.1 48 Z M108 58 A38 38 0 1 1 107.9 58 Z" fill="url(#gold)"/>', "bvs")}${moon(110, 96, 0.62)}${stud(118, 96, 6, "url(#ball)")}${B('<path d="M150 84 H178 V110 H150 Z" fill="url(#gold)"/>', "bvs")}${stud(166, 97, 6, "url(#ruby)")}`;

const symbols = [
  ...letters("purple", "silver"),
  // 4 candle
  `${candleFire}${B('<path d="M70 66 Q100 54 130 66 V150 H70 Z" fill="url(#cream)"/>')}${B('<path d="M70 68 Q80 78 79 104 Q75 112 70 104 Z M130 68 Q118 82 121 124 Q127 132 131 122 Z M96 64 Q104 62 107 70 Q108 92 101 92 Q95 90 96 64 Z" fill="#fffdf2"/>', "bvs")}${B('<path d="M24 146 H176 Q168 178 134 182 H66 Q32 178 24 146 Z" fill="url(#gold)"/>')}${B('<path d="M168 150 Q196 148 190 168 Q180 180 160 168" stroke="url(#gold)" stroke-width="9" fill="none"/>', "bvs")}${stud(100, 164, 8, "url(#amethyst)")}`,
  // 5 star potion
  flask("gold", "purple"),
  // 6 quill and ink
  `<g transform="rotate(24 100 100)">${B('<path d="M96 158 Q66 86 112 4 Q148 66 106 158 Z" fill="url(#petal2)"/>')}<path d="M101 178 Q98 90 116 26" stroke="#fff8e0" stroke-width="4.4" fill="none"/>${each(6, (i) => `<path d="M${101 + i * 1.6} ${136 - i * 17} L${84 + i * 2} ${118 - i * 17} M${102 + i * 1.6} ${132 - i * 17} L${124 - i} ${112 - i * 17}" stroke="#4b4fb5" stroke-width="2.4" opacity=".7"/>`)}</g>${B('<path d="M30 118 H104 L112 178 Q68 194 22 178 Z" fill="url(#night)"/>')}${B('<rect x="38" y="100" width="58" height="20" rx="7" fill="url(#gold)"/>', "bvs")}<g transform="translate(67 152)">${star(17, 7, "goldLt", 0, 0)}</g>${shine("M36 132 Q30 150 32 168", 5, 0.5)}`,
  // 7 crystal ball
  `${B('<path d="M40 150 Q100 132 160 150 L174 188 H26 Z" fill="url(#gold)"/>')}${B('<circle cx="100" cy="88" r="74" fill="url(#amethyst)"/>')}<clipPath id="cb"><circle cx="100" cy="88" r="70"/></clipPath><g clip-path="url(#cb)"><path d="M28 116 Q66 86 104 112 T176 96 V170 H28 Z" fill="#3a1b8f" opacity=".6"/><path d="M34 88 Q72 60 110 84 T170 70" stroke="#e7c8ff" stroke-width="7" opacity=".5" fill="none"/>${star(22, 7, "goldLt", 106, 84, 4)}${[[70, 60], [136, 118], [76, 118], [132, 56]].map(([x, y]) => `<polygon points="${poly(starPts(4, 8, 2.4, x, y))}" fill="#fff"/>`).join("")}</g>${shine("M48 78 Q54 46 84 34", 9, 0.75)}${[58, 100, 142].map((x) => stud(x, 170, 7, "url(#ball)")).join("")}`,
  // 8 moon key
  `<g transform="rotate(40 100 100)">${B('<path fill-rule="evenodd" d="M100 2 A40 40 0 1 1 99.9 2 Z M100 18 A24 24 0 1 0 100.1 18 Z" fill="url(#silver)"/><path d="M91 78 H109 V194 H91 Z M109 142 H138 V156 H124 V164 H138 V180 H109 Z" fill="url(#silver)"/>')}${B('<rect x="84" y="80" width="32" height="13" rx="6" fill="url(#gold)"/><rect x="86" y="120" width="28" height="9" rx="4" fill="url(#gold)"/>', "bvs")}${moon(104, 42, 0.4)}</g>`,
  // 9 wizard hat
  `${B('<path d="M52 148 Q70 92 82 56 Q98 10 156 22 Q136 32 130 50 Q134 96 148 148 Z" fill="url(#night)"/>')}${B('<path d="M8 150 Q100 114 192 150 Q176 186 100 188 Q24 186 8 150 Z" fill="url(#night)"/>')}${B('<path d="M56 130 Q100 146 144 130 L149 152 Q100 168 50 152 Z" fill="url(#goldLt)"/>', "bvs")}${star(15, 6, "goldLt", 104, 88)}${star(9, 3.6, "goldLt", 82, 112)}${star(8, 3.2, "goldLt", 124, 112)}${star(8, 3.2, "goldLt", 112, 52)}${stud(100, 148, 9, "url(#amethyst)")}${shine("M72 108 Q82 80 92 58", 5, 0.4)}`,
  // 10 star wand
  `<g transform="rotate(38 100 100)">${B('<rect x="91" y="66" width="18" height="130" rx="8" fill="url(#night)"/>')}${B('<rect x="87" y="90" width="26" height="11" rx="5" fill="url(#gold)"/><rect x="87" y="164" width="26" height="11" rx="5" fill="url(#gold)"/><rect x="86" y="184" width="28" height="14" rx="7" fill="url(#gold)"/>', "bvs")}</g>${star(56, 25, "goldLt", 140, 58)}${stud(140, 59, 13, "url(#amethyst)")}${[[48, 46, 14], [72, 22, 8], [30, 84, 9], [170, 130, 11], [150, 156, 7]].map(([x, y, q]) => `<polygon points="${poly(starPts(4, q, q * 0.3, x, y))}" fill="#fff3b8" stroke="#c97f1c" stroke-width="1.4"/>`).join("")}`,
  // 11 the grimoire
  book,
  // 12 comet star (wild)
  `${B(rays(8, 40, 97, "purple", 26), "bvs")}${B('<circle cx="100" cy="100" r="66" fill="url(#gold)"/>')}<circle cx="100" cy="100" r="56" fill="url(#night)"/>${star(54, 29, "goldLt", 100, 100, 8)}${stud(100, 100, 14, "url(#ball)")}`,
  // 13 amethyst (scatter)
  framedGem([[100, 4], [150, 34], [182, 100], [150, 166], [100, 196], [50, 166], [18, 100], [50, 34]], [150, 74, 232], 0.54),
  // 14 spell chest
  chest("purple", "silver", "ball", moon(102, 102, 0.36)),
  // 15 star timer
  timer("silver", "purple", "amethyst", "#b77bff"),
];

const r = random(61);
const shelf = (y) => `<rect x="0" y="${y}" width="320" height="8" fill="#4a2610"/>${each(26, (i) => { const x = i * 13, h = 26 + r() * 20; if (x > 86 && x < 226) return ""; return `<rect x="${x}" y="${(y - h).toFixed(0)}" width="11" height="${h.toFixed(0)}" rx="1.5" fill="${["#5a2a7a", "#28407f", "#7a2a34", "#2b6a5a", "#7a5424"][Math.floor(r() * 5)]}"/><rect x="${x}" y="${(y - h + 6).toFixed(0)}" width="11" height="2.4" fill="#e0aa48"/>`; })}`;
const cover = `${DEFS}<defs>${SCENE}${grad("wall", [[0, "#150d33"], [1, "#2c1546"]])}${grad("sky", [[0, "#0a0f3d"], [0.6, "#3a3aa8"], [1, "#a86bd8"]])}${radial("glow", [[0, "#fff6d0"], [0.3, "#d79bffbb"], [1, "#8a4bff00"]], 'cx=".5" cy=".5" r=".5"')}${grad("page", [[0, "#fffbe6"], [1, "#dcb87a"]])}${grad("beam", [[0, "#ffe9b000"], [1, "#ffeeb8cc"]])}</defs>
  <rect width="320" height="320" fill="url(#wall)"/>${shelf(78)}${shelf(140)}${shelf(202)}
  <path d="M92 214 V88 Q160 -8 228 88 V214 Z" fill="#6a4218"/><clipPath id="win"><path d="M100 208 V91 Q160 6 220 91 V208 Z"/></clipPath><g clip-path="url(#win)"><rect width="320" height="220" fill="url(#sky)"/>${dots(60, r, 96, 20, 128, 190, "#fff", 0.9)}<circle cx="190" cy="78" r="21" fill="#fff6d8"/><circle cx="199" cy="72" r="19" fill="#27297f"/><rect width="320" height="220" filter="url(#mist)" opacity=".25"/></g><path d="M160 46 V210 M98 128 H222" stroke="#6a4218" stroke-width="5"/>
  <circle cx="160" cy="196" r="140" fill="url(#glow)"/><polygon points="96,40 224,40 206,236 114,236" fill="url(#beam)" opacity=".6"/>
  <path d="M0 262 H320 V320 H0 Z" fill="#3a1d10"/><rect y="258" width="320" height="9" fill="#7a4a22"/>${each(6, (i) => `<path d="M0 ${274 + i * 9} H320" stroke="#28120a" stroke-width="1.6" opacity=".6"/>`)}
  <ellipse cx="160" cy="276" rx="112" ry="13" fill="#12060a" opacity=".6" filter="url(#blur2)"/><g filter="url(#bvs)"><path d="M46 268 L60 218 Q112 204 160 230 Q208 204 260 218 L274 268 Q210 256 160 276 Q110 256 46 268 Z" fill="#6a2fb8"/></g><path d="M58 260 L70 216 Q116 200 160 226 V268 Q112 246 58 260 Z M262 260 L250 216 Q204 200 160 226 V268 Q208 246 262 260 Z" fill="url(#page)" stroke="#8a5a26" stroke-width="1.5"/>${each(5, (i) => `<path d="M${76 - i * 2.4} ${224 + i * 7} Q112 ${212 + i * 7} 150 ${230 + i * 7} M${244 + i * 2.4} ${224 + i * 7} Q208 ${212 + i * 7} 170 ${230 + i * 7}" stroke="#7a4f9a" stroke-width="2" stroke-dasharray="9 3 5 3" fill="none" opacity=".75"/>`)}
  <g transform="translate(100 96) scale(.6)">${symbols[12]}</g><g transform="translate(4 184) scale(.42)">${symbols[4]}</g><g transform="translate(240 186) scale(.4)">${symbols[5]}</g>
  ${each(26, () => { const x = 70 + r() * 180, y = 50 + r() * 170, q = 2.5 + r() * 5; return `<polygon points="${poly(starPts(4, q, q * 0.28, x, y))}" fill="#fff3b8" opacity="${(0.4 + r() * 0.6).toFixed(2)}"/>`; })}${FINISH}`;

export default { symbols, cover };
