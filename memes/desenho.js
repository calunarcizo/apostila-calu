// Desenho próprio dos memes: uma capivara em SVG com várias expressões, um fundo de cor e alguns emojis.
// cena = { cor, humor, itens: [[emoji, x, y, tamanho], …] } num quadro de 320 × 200.
const olho = (x, r = 5) => `<circle cx="${x}" cy="88" r="${r}" fill="#2b1a10"/><circle cx="${x + 1.6}" cy="86" r="${r * 0.35}" fill="#fff"/>`;
const risco = (d, w = 4) => `<path d="${d}" fill="none" stroke="#2b1a10" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const aberto = (x) => `<circle cx="${x}" cy="87" r="10" fill="#fff" stroke="#2b1a10" stroke-width="2.5"/><circle cx="${x}" cy="87" r="4" fill="#2b1a10"/>`;
const BOCA_O = `<ellipse cx="160" cy="142" rx="8" ry="9" fill="#4a1f1a"/>`;
const HUMOR = {
  sorriso: olho(134) + olho(186) + risco("M146 136 Q160 148 174 136"),
  animado: risco("M126 90 Q134 80 142 90") + risco("M178 90 Q186 80 194 90") + `<path d="M142 134 H178 Q174 154 160 154 Q146 154 142 134Z" fill="#4a1f1a"/><path d="M150 149 Q160 143 170 149 Q166 154 160 154 Q154 154 150 149Z" fill="#e58b86"/>`,
  serio: olho(134) + olho(186) + risco("M122 76 L144 79") + risco("M198 76 L176 79") + risco("M148 140 H172"),
  surpreso: aberto(134) + aberto(186) + BOCA_O,
  chocado: aberto(134) + aberto(186) + risco("M122 72 Q134 64 146 71") + risco("M174 71 Q186 64 198 72") + `<ellipse cx="160" cy="144" rx="13" ry="12" fill="#4a1f1a"/>`,
  ironico: `<path d="M124 86 H144 A10 9 0 0 1 124 86Z M176 86 H196 A10 9 0 0 1 176 86Z" fill="#2b1a10"/>` + risco("M176 74 Q186 67 198 73") + risco("M148 141 Q164 143 176 133"),
  desconfiado: risco("M124 88 H144", 5) + risco("M176 88 H196", 5) + risco("M122 78 L146 82") + risco("M198 72 L176 76") + risco("M150 142 Q160 136 172 141"),
  cansado: risco("M124 86 Q134 93 144 86") + risco("M176 86 Q186 93 196 86") + risco("M126 100 Q134 104 142 100", 2) + risco("M178 100 Q186 104 194 100", 2) + risco("M150 141 H170"),
  triste: olho(134) + olho(186) + risco("M122 80 L142 73") + risco("M198 80 L178 73") + risco("M147 145 Q160 134 173 145") + `<path d="M196 98 q7 10 0 14 q-7 -4 0 -14Z" fill="#8fd0f0"/>`,
  bravo: olho(134) + olho(186) + risco("M122 72 L145 81", 5) + risco("M198 72 L175 81", 5) + risco("M147 143 Q160 134 173 143"),
  confuso: olho(134, 4) + aberto(186) + risco("M122 77 L144 77") + risco("M174 70 Q186 62 198 70") + risco("M146 141 q7 -6 14 0 t14 0")
};
export function desenho({ cor, humor, itens = [] }) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200" width="640" height="400" aria-hidden="true">
<rect width="320" height="200" fill="${cor}"/><circle cx="160" cy="112" r="92" fill="#fff" opacity=".13"/><rect y="180" width="320" height="20" fill="#000" opacity=".16"/>
<path d="M96 200 Q98 150 160 150 Q222 150 224 200Z" fill="#8a5a36"/>
<circle cx="118" cy="56" r="12" fill="#7a4d2d"/><circle cx="202" cy="56" r="12" fill="#7a4d2d"/><circle cx="118" cy="57" r="6" fill="#c08a68"/><circle cx="202" cy="57" r="6" fill="#c08a68"/>
<rect x="106" y="50" width="108" height="118" rx="44" fill="#a06c43"/><rect x="118" y="104" width="84" height="62" rx="30" fill="#bb8a60"/>
<ellipse cx="150" cy="117" rx="4.5" ry="6" fill="#3a2417"/><ellipse cx="170" cy="117" rx="4.5" ry="6" fill="#3a2417"/>
${HUMOR[humor]}
${itens.map(([e, x, y, t]) => `<text x="${x}" y="${y}" font-size="${t}" text-anchor="middle" dominant-baseline="central">${e}</text>`).join("")}</svg>`;
}
export const HUMORES = Object.keys(HUMOR);
