// Ilustrações do app: tudo SVG gerado por código, em escala real.
export const LANDMARKS = [
  { id: 'pessoa', h: 1.7, name: 'Uma pessoa' },
  { id: 'coqueiro', h: 10, name: 'Um coqueiro' },
  { id: 'cristo', h: 38, name: 'Cristo Redentor' },
  { id: 'lacerda', h: 72, name: 'Elevador Lacerda' },
  { id: 'eiffel', h: 330, name: 'Torre Eiffel' },
  { id: 'burj', h: 828, name: 'Burj Khalifa' },
];
export const nearest = m => LANDMARKS.reduce((a, b) => Math.abs(Math.log(b.h / m)) < Math.abs(Math.log(a.h / m)) ? b : a);

export const PALETTES = {
  noite: { sky: ['#0b2320', '#1d5a45'], moon: '#f6e7c1', far: '#1b5040', mid: '#123b2f', ground: '#0a211b', mark: '#8fbfa0', shade: '#6a9c7f', ink: '#f7f3e6', soft: '#b9d3c1', smoke: '#e9f3e6', light: '#ffcf87', star: 1 },
  brasa: { sky: ['#5b1f33', '#f0733a'], moon: '#ffe3a6', far: '#b04a35', mid: '#7a2c33', ground: '#3b1424', mark: '#ffd0a1', shade: '#eda679', ink: '#fff4e2', soft: '#ffd9bd', smoke: '#fff0dc', light: '#ffe3a6', star: 0 },
  dia: { sky: ['#8ccfd0', '#e9f1cf'], moon: '#fff6cf', far: '#8fc09a', mid: '#4d936c', ground: '#1d5a45', mark: '#2c6a55', shade: '#1b4f40', ink: '#0d2a22', soft: '#23483b', smoke: '#ffffff', light: '#e9f1cf', star: 0 },
};

// Cada marco ocupa 100 unidades de altura, base em y=0, centro em x=0.
const MARKS = {
  pessoa: p => `<circle cx="0" cy="-92" r="8" fill="${p.mark}"/><path d="M-13-79Q0-86 13-79L17-45 11-43 9-62 9 0H1.500L0-38-1.500 0H-9L-9-62-11-43-17-45Z" fill="${p.mark}"/><path d="M0-82Q9-83 13-79L17-45 11-43 9-62 9 0H1.500L0-38Z" fill="${p.shade}"/>`,
  coqueiro: p => `<path d="M-6 0Q2-40-3-80L1-80Q9-40 5 0Z" fill="${p.shade}"/>` +
    [[-38, -72, -24, -102], [-34, -48, -30, -84], [-14, -40, -22, -72], [36, -74, 20, -104], [36, -50, 30, -86], [16, -42, 24, -72]].map(([x, y, a, b], i) => `<path d="M-1-82Q${a} ${b} ${x} ${y}Q${a * .6} ${b + 17}-1-79Z" fill="${i % 2 ? p.shade : p.mark}"/>`).join('') + `<circle cx="-3" cy="-77" r="3.500" fill="${p.ground}"/><circle cx="4" cy="-76" r="3.500" fill="${p.ground}"/>`,
  cristo: p => `<path d="M-9 0L-7-21H7L9 0Z" fill="${p.shade}"/><path d="M-37-83L-5-85H5L37-83V-79.500L14-73 6-68 7-21H-7L-6-68-14-73-37-79.500Z" fill="${p.mark}"/><path d="M1-85H5L37-83V-79.500L14-73 6-68 7-21H2Z" fill="${p.shade}"/><path d="M-2.500-84H2.500V-89H-2.500Z" fill="${p.shade}"/><ellipse cx="0" cy="-94" rx="4.200" ry="6" fill="${p.mark}"/><path d="M-3-66L-4-24M2-62L3-24" stroke="${p.ground}" stroke-opacity=".25" stroke-width=".8"/>`,
  lacerda: p => `<path d="M58 0V-76L22-79V0Z" fill="${p.mid}"/><rect x="-9" y="-100" width="18" height="100" fill="${p.mark}"/><rect x="2" y="-100" width="7" height="100" fill="${p.shade}"/><rect x="9" y="-88" width="40" height="10" fill="${p.mark}"/><rect x="9" y="-80" width="40" height="2" fill="${p.shade}"/>` + [...Array(9)].map((_, i) => `<rect x="-5" y="${-93 + i * 10}" width="4" height="5" fill="${p.light}"/>`).join(''),
  eiffel: p => `<path d="M-19 0C-10-18-4-45-1.200-96H1.200C4-45 10-18 19 0H11C9-13-9-13-11 0Z" fill="${p.mark}"/><path d="M0-96H1.200C4-45 10-18 19 0H11C10-8 5-10 0-10Z" fill="${p.shade}"/><path d="M-.5-100H.5V-94H-.5Z" fill="${p.mark}"/><path d="M-13-19H13V-16H-13ZM-8-37H8V-34.500H-8ZM-2.500-86H2.500V-84H-2.500Z" fill="${p.mark}"/><path d="M-4-31L4-22M4-31L-4-22M-2-60L2.500-40M2-60L-2.500-40" stroke="${p.ground}" stroke-opacity=".45" stroke-width="1"/>`,
  burj: p => `<path d="M-13 0V-22H-10V-40H-7.500V-56H-5V-70H-3V-82H-1.200V-92L0-100 1.200-92V-82H3V-74H5V-60H7.500V-46H10V-28H13V0Z" fill="${p.mark}"/><path d="M0-100L1.200-92V-82H3V-74H5V-60H7.500V-46H10V-28H13V0H1Z" fill="${p.shade}"/>`,
};

/** Beck em pé: base (piteira) em (x,y), altura h. */
function joint(x, y, h, id) {
  const w = Math.max(4, h / 8.5), a = w * .3, b = w * .5, t = y - h, f = h * .2, e = Math.min(h * .07, 16);
  return `<g><path d="M${x - a} ${y}L${x - b} ${t + e}Q${x} ${t + e - w * .2} ${x + b} ${t + e}L${x + a} ${y}Z" fill="#f8f1de"/>
<path d="M${x + b * .15} ${t + e}L${x + b} ${t + e}L${x + a} ${y}H${x + a * .15}Z" fill="#dccfae"/>
<path d="M${x - a} ${y}L${x - a - (b - a) * .2} ${y - f}H${x + a + (b - a) * .2}L${x + a} ${y}Z" fill="#d98a4b"/><path d="M${x + a * .15} ${y}V${y - f}H${x + a + (b - a) * .2}L${x + a} ${y}Z" fill="#b96b34"/>
<path d="M${x - b * .8} ${t + h * .42}L${x + b * .85} ${t + h * .36}M${x - b * .72} ${t + h * .62}L${x + b * .78} ${t + h * .57}" stroke="#c8b98f" stroke-width="${Math.max(.6, w * .035)}"/>
<circle cx="${x}" cy="${t + e * .6}" r="${Math.min(52, Math.max(12, w * 1.9))}" fill="url(#${id}g)"/>
<path d="M${x - b} ${t + e}Q${x - b * .9} ${t + e * .1} ${x - b * .25} ${t}Q${x + b * .5} ${t - e * .15} ${x + b * .8} ${t + e * .35}L${x + b} ${t + e}Q${x} ${t + e + w * .2} ${x - b} ${t + e}Z" fill="#ff6a2b"/>
<path d="M${x - b * .6} ${t + e * .7}Q${x - b * .3} ${t + e * .1} ${x + b * .35} ${t + e * .35}L${x + b * .1} ${t + e * .8}Z" fill="#ffc35c"/></g>`;
}

function smoke(x, y, c) {
  const s = (d, w, o) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" opacity="${o}"/>`;
  return s(`M${x} ${y - 6}c-16-22 24-30 6-54s14-38 40-44 60-2 84-30`, 22, .08) + s(`M${x} ${y - 6}c-14-20 20-30 4-52s16-34 42-40 52 0 78-26`, 11, .16) + s(`M${x} ${y - 5}c-10-18 14-28 2-46s-8-34 12-52`, 4, .5) + s(`M${x + 2} ${y - 5}c12-14-4-26 8-42s26-14 30-34`, 2.5, .4);
}

let uid = 0;
/** Cena: torre de `m` metros de beck ao lado do marco mais próximo, na mesma escala. */
export function scene(m, { pal = 'noite', w = 400, h = 430, top = 110, base = 62, labels = true, fmt = v => v.toFixed(0) + ' m' } = {}) {
  const p = PALETTES[pal], id = 's' + uid++, mk = nearest(Math.max(m, .11)), G = h - base, room = G - top;
  const k = room / Math.max(m, mk.h), jh = Math.max(3, m * k), lh = mk.h * k, jx = w * .33, lx = w * .7;
  let r = 7; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647;
  const stars = p.star ? [...Array(46)].map(() => `<circle cx="${(rnd() * w).toFixed(1)}" cy="${(rnd() * h * .55).toFixed(1)}" r="${(.5 + rnd() * 1.1).toFixed(1)}" fill="${p.ink}" opacity="${(.25 + rnd() * .6).toFixed(2)}"/>`).join('') : '';
  const lights = [...Array(34)].map(() => `<rect x="${(rnd() * w).toFixed(1)}" y="${(G - 3 - rnd() * 13).toFixed(1)}" width="2" height="2" fill="${p.light}" opacity="${(.35 + rnd() * .6).toFixed(2)}"/>`).join('');
  const X = f => (w * f).toFixed(1);
  return `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMax slice" role="img" aria-label="Seus becks enfileirados dão ${fmt(m)}, ao lado de: ${mk.name}, ${fmt(mk.h)}" xmlns="http://www.w3.org/2000/svg" font-family="Figtree, system-ui, sans-serif">
<defs><linearGradient id="${id}s" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${p.sky[0]}"/><stop offset="1" stop-color="${p.sky[1]}"/></linearGradient><radialGradient id="${id}g"><stop stop-color="#ff8a3c" stop-opacity=".75"/><stop offset="1" stop-color="#ff8a3c" stop-opacity="0"/></radialGradient></defs>
<rect width="${w}" height="${h}" fill="url(#${id}s)"/>${stars}
<circle cx="${X(.84)}" cy="${h * .2}" r="46" fill="${p.moon}" opacity=".1"/><circle cx="${X(.84)}" cy="${h * .2}" r="27" fill="${p.moon}"/><circle cx="${w * .84 + 8}" cy="${h * .2 - 6}" r="5" fill="${p.sky[1]}" opacity=".18"/><circle cx="${w * .84 - 9}" cy="${h * .2 + 7}" r="7" fill="${p.sky[1]}" opacity=".14"/>
<path d="M0 ${G}V${G - 62}C${X(.08)} ${G - 78} ${X(.12)} ${G - 60} ${X(.2)} ${G - 48}C${X(.3)} ${G - 34} ${X(.42)} ${G - 56} ${X(.47)} ${G - 104}C${X(.5)} ${G - 128} ${X(.56)} ${G - 128} ${X(.59)} ${G - 100}C${X(.62)} ${G - 62} ${X(.7)} ${G - 46} ${X(.78)} ${G - 60}S${X(.93)} ${G - 88} ${w} ${G - 72}V${G}Z" fill="${p.far}"/>
<path d="M0 ${G}V${G - 22}C${X(.1)} ${G - 40} ${X(.2)} ${G - 34} ${X(.3)} ${G - 20}S${X(.52)} ${G - 14} ${X(.64)} ${G - 30}S${X(.9)} ${G - 38} ${w} ${G - 16}V${G}Z" fill="${p.mid}"/>${lights}
${smoke(jx, G - jh, p.smoke)}
<g transform="translate(${lx.toFixed(1)} ${G + 2}) scale(${(lh / 100).toFixed(4)})">${MARKS[mk.id](p)}</g>
<path d="M0 ${G}Q${X(.5)} ${G - 9} ${w} ${G}V${h}H0Z" fill="${p.ground}"/>
${joint(jx, G + 2, jh, id)}
${labels ? `<g text-anchor="middle" fill="${pal === 'dia' ? '#fff' : p.ink}"><text x="${jx}" y="${G + 25}" font-size="16" font-weight="700">${fmt(m)}</text><text x="${jx}" y="${G + 44}" font-size="13" opacity=".8">Seus becks</text><text x="${lx}" y="${G + 25}" font-size="16" font-weight="700">${fmt(mk.h)}</text><text x="${lx}" y="${G + 44}" font-size="13" opacity=".8">${mk.name}</text></g>` : ''}</svg>`;
}

/** Planta da pausa: cresce conforme o progresso (0 a 1). */
export function plant(pr) {
  const n = Math.round(1 + pr * 6), top = 172 - 18 - pr * 104;
  const leaf = (x, y, a, s, c) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})"><path d="M0 0C10-13 32-15 46-2 32 9 11 9 0 0Z" fill="${c}"/><path d="M0 0Q22-5 42-2" stroke="#0f3b2c" stroke-opacity=".35" fill="none"/></g>`;
  let ls = '';
  for (let i = 0; i < n; i++) { const y = 160 - (160 - top) * (i + 1) / n, s = .6 + (1 - i / n) * .55 * (.4 + pr * .6); ls += leaf(120, y, -22 - i * 4, s, '#4fa56f') + leaf(120, y, 202 + i * 4, s, '#3a8a5b'); }
  return `<svg viewBox="0 0 240 240" role="img" aria-label="Planta que cresce com a sua pausa: ${Math.round(pr * 100)}%"><circle cx="120" cy="112" r="100" fill="#ffd79a" opacity=".22"/><circle cx="120" cy="112" r="74" fill="#ffd79a" opacity=".25"/><ellipse cx="120" cy="226" rx="68" ry="7" fill="#000" opacity=".22"/><path d="M120 172Q116 ${(172 + top) / 2} 120 ${top}" stroke="#2f7a4f" stroke-width="5" fill="none" stroke-linecap="round"/>${ls}${leaf(120, top + 3, -90, .55, '#7cc78d')}
<path d="M80 178H160L150 220Q149 225 143 225H97Q91 225 90 220Z" fill="#e4672f"/><path d="M124 178H160L150 220Q149 225 143 225H120Z" fill="#c04f22"/><rect x="74" y="168" width="92" height="15" rx="4" fill="#f47c3f"/><path d="M124 168H162Q166 168 166 172V179Q166 183 162 183H124Z" fill="#d65d2a"/></svg>`;
}

export const FOODS = [
  ['Pizza de calabresa', '<path d="M50 90L14 26Q50 6 86 26Z" fill="#f6b73c"/><path d="M14 26Q50 6 86 26L82 34Q50 16 18 34Z" fill="#c4703a"/><circle cx="42" cy="40" r="8" fill="#c8402f"/><circle cx="62" cy="44" r="7" fill="#c8402f"/><circle cx="50" cy="64" r="7" fill="#c8402f"/>'],
  ['Coxinha com catupiry', '<path d="M50 10Q56 32 74 50Q88 68 72 82Q50 94 28 82Q12 68 26 50Q44 32 50 10Z" fill="#dd8b35"/><path d="M50 10Q56 32 74 50Q88 68 72 82Q62 88 50 88Q70 64 50 10Z" fill="#b9682a"/><path d="M36 58l3 2M44 70l3 1M32 70l2 2M46 48l2 2" stroke="#ffd08a" stroke-width="3" stroke-linecap="round"/>'],
  ['Hambúrguer duplo', '<path d="M14 42Q16 16 50 16T86 42Z" fill="#dd8b35"/><path d="M12 46H88V54Q80 60 72 54 64 60 56 54 48 60 40 54 32 60 24 54 16 60 12 54Z" fill="#5fb36f"/><rect x="14" y="58" width="72" height="11" rx="5" fill="#7a3a26"/><path d="M14 72H86Q86 86 74 86H26Q14 86 14 72Z" fill="#c4703a"/><path d="M34 28l5-2M50 24h5M64 30l4 2" stroke="#ffe9c2" stroke-width="3" stroke-linecap="round"/>'],
  ['Açaí com granola', '<path d="M12 44H88Q86 84 60 88H40Q14 84 12 44Z" fill="#f3ead2"/><path d="M52 44H88Q86 84 60 88H50Q58 70 52 44Z" fill="#d6c9a5"/><ellipse cx="50" cy="42" rx="38" ry="14" fill="#54224f"/><circle cx="36" cy="38" r="7" fill="#f6d874"/><circle cx="48" cy="34" r="7" fill="#f6d874"/><path d="M60 38l5 3M68 40l4-3M58 46l5 1M70 46l3 1" stroke="#dd8b35" stroke-width="4" stroke-linecap="round"/>'],
  ['Brigadeiro de panela', '<path d="M22 56L30 90H70L78 56Z" fill="#f0733a"/><path d="M50 56H78L70 90H54Z" fill="#c04f22"/><circle cx="50" cy="44" r="30" fill="#5a2f22"/><path d="M50 14A30 30 0 0 1 72 64Q66 30 50 14Z" fill="#3f1e16"/><path d="M34 34l5 3M46 24l4 4M40 50l6-1M58 40l2 6M28 46l3 4M62 28l4 3" stroke="#e8a15c" stroke-width="3.500" stroke-linecap="round"/>'],
  ['Pastel com caldo de cana', '<path d="M10 66Q14 24 52 20Q84 22 88 60L80 66 74 62 66 69 58 65 50 72 42 67 32 74 24 69 16 74Z" fill="#eeb04a"/><path d="M52 20Q84 22 88 60L80 66 74 62 66 69 58 65Q70 40 52 20Z" fill="#cf8a30"/><circle cx="36" cy="44" r="4" fill="#fbd68b"/><circle cx="50" cy="52" r="3" fill="#fbd68b"/><circle cx="28" cy="56" r="3" fill="#fbd68b"/>'],
].map(([name, a]) => ({ name, svg: `<svg viewBox="0 0 100 100" aria-hidden="true">${a}</svg>` }));

const P = {
  beck: '<path d="M3 17l13-3.500 1 3.300L4 19.500zM18.500 13l2-.5.8 3-1.900.6M8 15.700l.8 3M17 10c-1.500-2 1.500-3 0-5M20.500 9c-1.200-1.700 1.200-2.500 0-4.500"/>',
  blunt: '<path d="M3 15.500q0-2.500 2.500-2.500H17l2 2.500L17 18H5.500Q3 18 3 15.500zM8 13l2 5M12 13l2 5M19 9c-1.500-2 1.500-3 0-5"/>',
  bong: '<path d="M10 3h5M11 3v8.500a5 5 0 1 0 3 0V3M8 16.500h9M8.500 13L5 9.500M3.500 11L6.500 8"/>',
  pipe: '<path d="M3 8h9v5a4.500 4.500 0 0 1-9 0zM12 12c4 0 4 4 9 4M7.500 5c-1-1.500 1-2 0-3"/>',
  vape: '<rect x="8" y="8" width="8" height="13" rx="2"/><path d="M10 8V4h4v4M11 12h2M11 17h2"/>',
  comida: '<path d="M20.500 12A8.500 8.500 0 1 1 12 3.500c0 2.500 1.500 4 4 4 0 2.500 2 4.500 4.500 4.500zM9 9h.01M8 14h.01M13 13h.01M13 17.500h.01"/>',
  oleo: '<path d="M12 3s6.500 6.500 6.500 11.500a6.500 6.500 0 0 1-13 0C5.500 9.500 12 3 12 3zM9 15a3 3 0 0 0 3 3"/>',
  dab: '<path d="M12 21c-4 0-6.500-2.500-6.500-6 0-4 3.500-5 4-10 3 1.500 4 4 4 6 1-.5 1.500-1.500 1.500-2.500 2.500 2 3.500 4 3.500 6.500 0 3.500-2.500 6-6.500 6z"/>',
  casa: '<path d="M4 11l8-7 8 7v8.500H14.500V14h-5v5.500H4z"/>', diario: '<path d="M12 6.500C10 5 7 4.500 3.500 5v13c3.500-.5 6.500 0 8.500 1.500 2-1.500 5-2 8.500-1.500V5C17 4.500 14 5 12 6.500zM12 6.500v13"/>',
  ano: '<path d="M4 20h16M6 20V13h3.500v7M10.500 20V4H14v16M15 20V9.500h3.500V20"/>', pausa: '<path d="M12 20V11M12 13c-5 0-7-2.500-7-7 5 0 7 2.500 7 7zM12 11c0-3.500 2-6 7-6 0 4.500-2.500 6.500-7 6.500"/>',
  mais: '<rect x="4" y="4" width="6.500" height="6.500" rx="1.500"/><rect x="13.500" y="4" width="6.500" height="6.500" rx="1.500"/><rect x="4" y="13.500" width="6.500" height="6.500" rx="1.500"/><rect x="13.500" y="13.500" width="6.500" height="6.500" rx="1.500"/>',
  plus: '<path d="M12 5v14M5 12h14"/>', sacola: '<path d="M5 8h14l-1 12H6zM8.500 8a3.500 3.500 0 0 1 7 0"/>', balanca: '<path d="M12 4v16M8 20h8M5 7h14M5 7l-2.500 6.500h5zM19 7l-2.500 6.500h5z"/>',
  pote: '<path d="M7 4h10v3H7zM6 7h12v11a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2zM6 12h12"/>', camera: '<path d="M4 8h3.500L9 5.500h6L16.500 8H20v11H4z"/><circle cx="12" cy="13" r="3.500"/>',
  seta: '<path d="M9 5l7 7-7 7"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>', lixo: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>', check: '<path d="M5 12.500l4.500 4.500L19 7"/>', relogio: '<circle cx="12" cy="12" r="8.500"/><path d="M12 7v5l3.500 2"/>',
  v1: '<circle cx="12" cy="12" r="8.500"/><path d="M8.500 16q3.500-3.500 7 0M9 9.500v.5M15 9.500v.5"/>', v2: '<circle cx="12" cy="12" r="8.500"/><path d="M8.500 15.500q3.500-1.500 7 0M9 9.500v.5M15 9.500v.5"/>', v3: '<circle cx="12" cy="12" r="8.500"/><path d="M8.500 15h7M9 9.500v.5M15 9.500v.5"/>', v4: '<circle cx="12" cy="12" r="8.500"/><path d="M8.500 14q3.500 3.500 7 0M9 9.500v.5M15 9.500v.5"/>', v5: '<circle cx="12" cy="12" r="8.500"/><path d="M7.500 13.500h9q-1 4-4.500 4t-4.500-4zM8 10q1-1.500 2 0M14 10q1-1.500 2 0"/>',
  pizza: '<path d="M12 21L4 6q8-4.500 16 0zM9 10h.01M14 9.500h.01M12 14h.01"/>', tanque: '<path d="M4 20V5h9v15M3 20h11M6.500 8.500h4V12h-4zM13 11h2.500v6a1.800 1.800 0 0 0 3.500 0V9l-3-3"/>', aviao: '<path d="M10.500 13L4 11l1.500-1.500 7 .5L17 5.500q2-1.500 2.500-1t-1 2.500L14 11.500l.5 7L13 20l-2-6.500-3 3v2L6.500 20 5.500 17.500 3 16.500 4.500 15h2z"/>', carteira: '<path d="M4 7h15v12H4zM4 7l11-3v3M15 12h4v3h-4z"/>',
};
export const icon = n => `<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.700" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n]}</svg>`;

export const LOGO = `<svg class="logo" viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64" rx="16" fill="#0f3b2c"/><path d="M42 22c-7-5 6-8 0-15M48 23c-4-4 5-7 2-12" stroke="#e9f3e6" stroke-width="2.500" fill="none" stroke-linecap="round" opacity=".75"/><g transform="rotate(-45 32 38)"><path d="M8 35L46 32.500V43.500L8 41Z" fill="#f8f1de"/><path d="M8 38L46 38V43.500L8 41Z" fill="#dccfae"/><path d="M8 35L18 34.300V41.700L8 41Z" fill="#d98a4b"/><path d="M46 32.500Q53 33 53 38T46 43.500Z" fill="#ff6a2b"/></g></svg>`;
