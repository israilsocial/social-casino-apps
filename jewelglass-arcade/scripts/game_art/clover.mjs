// Cloverlight Glen: lucky woodland.
import { DARK, DEFS, SCENE, FINISH, pt, poly, each, grad, radial, B, stud, letters, framedGem, chest, timer, coin, shine, random, dots } from "./kit.mjs";

const leaf = "M100 100 C84 82 52 78 52 52 C52 32 74 22 86 32 C94 38 98 46 100 52 C102 46 106 38 114 32 C126 22 148 32 148 52 C148 78 116 82 100 100 Z";
const cloverShape = (fill) => [0, 90, 180, 270].map((a) => `<path transform="rotate(${a + 45} 100 100)" d="${leaf}" fill="url(#${fill})"/>`).join("");
const clover = (fill, s = 1, extra = "") => `<g transform="translate(100 100) scale(${s}) translate(-100 -100)">${extra}${B(cloverShape(fill))}${[0, 90, 180, 270].map((a) => `<path transform="rotate(${a + 45} 100 100)" d="M100 92 V56 M100 74 L84 58 M100 74 L116 58" stroke="#fff" stroke-width="3" opacity=".35" fill="none" stroke-linecap="round"/>`).join("")}</g>`;

const symbols = [
  ...letters("green"),
  // 4 horseshoe
  `${B('<path d="M40 176 L36 104 Q30 24 100 22 Q170 24 164 104 L160 176 H128 L132 108 Q134 58 100 58 Q66 58 68 108 L72 176 Z" fill="url(#silver)"/>')}${[[53, 150], [51, 112], [58, 72], [82, 44], [118, 44], [142, 72], [149, 112], [147, 150]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5.5" fill="#2b3252"/>`).join("")}${B('<path d="M34 164 H76 V184 H34 Z M124 164 H166 V184 H124 Z" fill="url(#gold)"/>', "bvs")}`,
  // 5 toadstool
  `${B('<path d="M80 98 Q76 140 66 170 Q100 188 134 170 Q124 140 120 98 Z" fill="url(#cream)"/>')}${B('<path d="M18 108 Q22 28 100 24 Q178 28 182 108 Q100 128 18 108 Z" fill="url(#red)"/>')}
   ${[[62, 72, 13], [104, 52, 15], [144, 78, 12], [92, 94, 9], [40, 98, 7], [128, 102, 7]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.82}" fill="#fff8e6" stroke="#7a1712" stroke-width="1.5"/>`).join("")}${B('<path d="M36 176 Q46 146 54 172 Q62 140 70 174 Q100 190 130 174 Q138 142 146 172 Q154 148 164 176 Q100 196 36 176 Z" fill="url(#green)"/>', "bvs")}${shine("M38 80 Q48 50 74 38")}`,
  // 6 ladybird
  `${B(each(3, (i) => `<path d="M56 ${84 + i * 28} L22 ${66 + i * 34} M144 ${84 + i * 28} L178 ${66 + i * 34}" stroke="#30333f" stroke-width="8" fill="none"/>`) + '<path d="M86 38 Q74 18 58 18 M114 38 Q126 18 142 18" stroke="#30333f" stroke-width="7" fill="none"/>', "bvs")}${B('<circle cx="100" cy="56" r="33" fill="#343848"/>')}
   ${B('<path d="M98 60 Q36 58 38 120 Q42 172 98 184 Z M102 60 Q164 58 162 120 Q158 172 102 184 Z" fill="url(#red)"/>')}${[[70, 92, 11], [130, 92, 11], [62, 130, 10], [138, 130, 10], [82, 158, 8], [118, 158, 8]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#231a22"/>`).join("")}${stud(86, 44, 6, "#fff")}${stud(114, 44, 6, "#fff")}${shine("M54 104 Q56 82 74 74")}`,
  // 7 clover coin
  coin(`<g transform="translate(100 100) scale(.66) translate(-100 -100)">${clover("green")}</g>`),
  // 8 golden harp
  `${B('<path d="M48 180 Q30 96 52 30 Q62 10 80 24 Q104 50 138 44 Q162 40 168 58 Q170 74 152 72 L74 176 Q62 192 48 180 Z M66 158 L140 70 Q104 74 72 48 Q56 100 66 158 Z" fill-rule="evenodd" fill="url(#gold)"/>')}${each(6, (i) => `<path d="M${74 + i * 11} ${57 + Math.min(i, 4) * 4} V${146 - i * 13}" stroke="#fff3c0" stroke-width="2.6"/><path d="M${75.6 + i * 11} ${57 + Math.min(i, 4) * 4} V${146 - i * 13}" stroke="${DARK}" stroke-width="1" opacity=".6"/>`)}${B('<rect x="36" y="174" width="58" height="14" rx="6" fill="url(#goldLt)"/>', "bvs")}${stud(62, 30, 8, "url(#jade)")}${stud(155, 58, 6, "url(#jade)")}`,
  // 9 green top hat
  `${B('<path d="M52 142 Q46 80 54 34 Q100 18 146 34 Q154 80 148 142 Z" fill="url(#green)"/>')}${B('<path d="M12 140 Q100 116 188 140 Q184 172 100 176 Q16 172 12 140 Z" fill="url(#green)"/>')}${B('<path d="M50 108 Q100 124 150 108 L149 136 Q100 152 51 136 Z" fill="#30271f"/>', "bvs")}${B('<path fill-rule="evenodd" d="M78 104 H122 V150 H78 Z M89 115 V139 H111 V115 Z" fill="url(#goldLt)"/>', "bvs")}${shine("M64 48 Q60 74 62 98")}`,
  // 10 rainbow
  `${B('<path d="M14 142 A86 86 0 0 1 186 142 H134 A34 34 0 0 0 66 142 Z" fill="#fff"/>')}${["#e63b36", "#f98b24", "#ffd93a", "#3dbb55", "#2f7fe0", "#8a45cf"].map((c, i) => `<path d="M${18.5 + i * 8.6} 142 A${81.5 - i * 8.6} ${81.5 - i * 8.6} 0 0 1 ${181.5 - i * 8.6} 142" fill="none" stroke="${c}" stroke-width="9"/>`).join("")}<path d="M27 122 A76 76 0 0 1 82 68" stroke="#fff" stroke-width="5" opacity=".6" fill="none" stroke-linecap="round"/>
   ${B('<path d="M12 170 Q2 146 26 142 Q32 122 52 130 Q74 126 76 148 Q92 158 78 172 Z M122 172 Q108 158 124 148 Q126 126 148 130 Q168 122 174 142 Q198 146 188 170 Z" fill="url(#cream)"/>')}`,
  // 11 emerald crown
  `${B('<path d="M24 150 L14 62 L58 98 L100 26 L142 98 L186 62 L176 150 Z" fill="url(#gold)"/>')}${B('<path d="M24 144 Q100 164 176 144 L172 176 Q100 194 28 176 Z" fill="url(#goldLt)"/>', "bvs")}${[[14, 58, 9], [100, 24, 11], [186, 58, 9]].map(([x, y, r]) => stud(x, y, r, "url(#jade)")).join("")}<g transform="translate(100 114) scale(.33) translate(-100 -100)">${clover("green")}</g>${[52, 84, 116, 148].map((x) => stud(x, 168 - Math.abs(x - 100) * 0.05, 6, "url(#jade)")).join("")}`,
  // 12 golden four-leaf clover (wild)
  clover("goldLt", 1.02, `${B('<path d="M104 104 Q122 150 150 176" fill="none" stroke="url(#gold)" stroke-width="12"/>', "bvs")}`) + stud(100, 100, 12, "url(#jade)"),
  // 13 dew gem (scatter)
  framedGem(Array.from({ length: 8 }, (_, i) => pt(94, i * 45 + 22.5)), [38, 184, 84]),
  // 14 woodland chest
  chest("green", "gold", "sun", `<g transform="translate(100 102) scale(.24) translate(-100 -100)">${clover("green")}</g>`),
  // 15 glen timer
  timer("gold", "leaf", "jade", "#6fd66a"),
];

const r = random(41);
const tree = (x, w, h, c) => `<path d="M${x - w} 260 Q${x - w * 0.4} 200 ${x - w * 0.55} ${260 - h} L${x + w * 0.55} ${260 - h} Q${x + w * 0.4} 200 ${x + w} 260 Z" fill="${c}"/>`;
const blob = (x, y, s, c) => each(9, (i) => `<circle cx="${(x + Math.cos(i * 0.7) * s * (0.4 + r() * 0.7)).toFixed(0)}" cy="${(y + Math.sin(i * 0.7) * s * 0.7).toFixed(0)}" r="${(s * (0.35 + r() * 0.35)).toFixed(0)}" fill="${c}"/>`);
const cover = `${DEFS}<defs>${SCENE}${grad("sky", [[0, "#0b3b35"], [0.5, "#3f9a5b"], [1, "#d8f08a"]])}${radial("halo", [[0, "#ffffe0"], [0.3, "#f3ff9acc"], [1, "#d8ff7a00"]], 'cx=".5" cy=".5" r=".5"')}${grad("hill", [[0, "#7ccf4c"], [1, "#14532e"]])}${grad("ray", [[0, "#fbffc4aa"], [1, "#fbffc400"]])}</defs>
  <rect width="320" height="320" fill="url(#sky)"/><g filter="url(#blur6)" opacity=".8">${blob(50, 90, 60, "#2f7f4b")}${blob(270, 90, 60, "#2f7f4b")}${tree(120, 16, 200, "#2c6b45")}${tree(214, 14, 200, "#2c6b45")}</g>
  <circle cx="160" cy="138" r="150" fill="url(#halo)"/>${[-34, -16, 2, 20, 38].map((a) => `<polygon points="150,-20 170,-20 206,300 114,300" transform="rotate(${a} 160 -10)" fill="url(#ray)" opacity=".34"/>`).join("")}
  <path d="M0 232 Q80 196 160 226 T320 220 V320 H0 Z" fill="url(#hill)"/><g filter="url(#bvs)">${tree(26, 40, 270, "#4a3322")}${tree(298, 42, 270, "#4a3322")}</g>${blob(18, 34, 56, "#1c5a34")}${blob(302, 30, 58, "#1c5a34")}${blob(60, 6, 40, "#2e7d42")}${blob(256, 4, 42, "#2e7d42")}
  <ellipse cx="160" cy="262" rx="84" ry="19" fill="#0b3a22" opacity=".55" filter="url(#blur2)"/><g transform="translate(70 66) scale(.9)">${clover("green", 1.06, `${B('<path d="M104 104 Q116 160 100 206" fill="none" stroke="url(#green)" stroke-width="13"/>', "bvs")}`)}</g>
  <g transform="translate(18 208) scale(.42)">${symbols[5]}</g><g transform="translate(238 226) scale(.32)">${symbols[5]}</g>
  <path d="M0 292 Q70 262 150 292 T320 284 V320 H0 Z" fill="#0f4527"/>${each(26, () => { const x = r() * 320, y = 286 + r() * 30; return `<path d="M${x.toFixed(0)} ${y.toFixed(0)} q-4 -14 -8 -20 M${x.toFixed(0)} ${y.toFixed(0)} q3 -16 8 -24" stroke="#5fbf4e" stroke-width="2.4" fill="none"/>`; })}
  ${dots(60, r, 20, 60, 280, 220, "#fbffb0", 1.9)}${FINISH}`;

export default { symbols, cover };
