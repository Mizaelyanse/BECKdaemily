// Regras de negócio puras: sem DOM, testáveis no Node (npm test).
export const DAY = 864e5;
export const BECK_M = 0.11;      // comprimento médio de um beck, em metros
export const BECK_MIN = 12;      // minutos por sessão
export const WEEKS = 365 / 7;

// Valores aproximados usados só para comparação.
export const PRICES = { pizza: 60, tanque: 310, passagem: 650, salario: 1621 };

export const startOfDay = t => { const d = new Date(t); d.setHours(0, 0, 0, 0); return +d; };
export const startOfMonth = t => { const d = new Date(t); return +new Date(d.getFullYear(), d.getMonth(), 1); };
export const addDays = (t, n) => { const d = new Date(t); d.setDate(d.getDate() + n); return +d; };
export const daysBetween = (a, b) => Math.round((startOfDay(b) - startOfDay(a)) / DAY);

export const sum = (list, f) => list.reduce((s, x) => s + f(x), 0);
export const sessions = es => es.filter(e => e.kind === 'sessao');
export const buys = es => es.filter(e => e.kind === 'compra');

/** Aceita "1,5", "1.5", "R$ 1.234,56". Devolve NaN se não for número. */
export function parseNum(v) {
  let s = String(v ?? '').replace(/[^\d.,-]/g, '');
  if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.');
  return s === '' ? NaN : Number(s);
}

/** Preço médio por grama das compras dos últimos 90 dias; sem compras, usa o preço do perfil. */
export function avgPrice(es, fallback, now = Date.now()) {
  const all = buys(es).filter(b => b.g > 0);
  const recent = all.filter(b => b.at >= now - 90 * DAY && b.at <= now);
  const use = recent.length ? recent : all;
  return use.length ? sum(use, b => b.price) / sum(use, b => b.g) : fallback;
}

/** Ritmo real: média dos últimos 30 dias, ou desde o primeiro registro se for mais recente. */
export function rhythm(es, now = Date.now()) {
  const ss = sessions(es).filter(s => s.at <= now);
  if (!ss.length) return null;
  const first = Math.min(...ss.map(s => s.at));
  const days = Math.min(30, daysBetween(first, now) + 1);
  const from = addDays(startOfDay(now), 1 - days);
  const win = ss.filter(s => s.at >= from);
  const g = sum(win, s => s.g);
  return { days, perWeek: win.length / days * 7, g: win.length ? g / win.length : 0, early: days < 7 };
}

export function year({ perWeek, g, price }) {
  const becks = perWeek * WEEKS, grams = becks * g, cost = grams * price;
  return { becks, grams, cost, meters: becks * BECK_M, hours: becks * BECK_MIN / 60, papers: becks / 32 };
}

export function totals(es, from, to, price) {
  const ss = sessions(es).filter(s => s.at >= from && s.at < to);
  const grams = sum(ss, s => s.g);
  return { becks: ss.length, grams, cost: grams * price, meters: ss.length * BECK_M };
}

export function month(es, now = Date.now()) {
  const from = startOfMonth(now), b = buys(es).filter(e => e.at >= from && e.at <= now);
  return { spent: sum(b, e => e.price), bought: sum(b, e => e.g), count: sessions(es).filter(e => e.at >= from && e.at <= now).length };
}

/** Estoque estimado: tudo que entrou menos o que foi usado desde a primeira compra. */
export function stock(es) {
  const b = buys(es); if (!b.length) return null;
  const first = Math.min(...b.map(e => e.at));
  return Math.max(0, sum(b, e => e.g) - sum(sessions(es).filter(s => s.at >= first), s => s.g));
}

export function daily(es, n = 30, now = Date.now()) {
  const out = [], idx = new Map();
  for (let i = n - 1; i >= 0; i--) { const at = addDays(startOfDay(now), -i); idx.set(at, out.length); out.push({ at, g: 0, n: 0 }); }
  for (const s of sessions(es)) { const i = idx.get(startOfDay(s.at)); if (i !== undefined) { out[i].g += s.g; out[i].n++; } }
  return out;
}

export function patterns(es) {
  const week = Array(7).fill(0), hours = Array(24).fill(0);
  for (const s of sessions(es)) { const d = new Date(s.at); week[d.getDay()]++; hours[d.getHours()]++; }
  return { week, hours, topDay: week.indexOf(Math.max(...week)), topHour: hours.indexOf(Math.max(...hours)) };
}

/** Maior intervalo sem fumar, em ms, contando o intervalo atual. */
export function longestGap(es, now = Date.now()) {
  const ts = sessions(es).map(s => s.at).filter(t => t <= now).sort((a, b) => a - b);
  let best = 0; ts.forEach((t, i) => { best = Math.max(best, (ts[i + 1] ?? now) - t); });
  return best;
}
