// Estado do app. Tudo fica no localStorage deste navegador; nada é enviado.
import { DAY, addDays, startOfDay } from './calc.js';
const KEY = 'beckdaemily.v1';
export const blank = () => ({ v: 1, ready: false, demo: false, name: '', price: 5, goal: 200, entries: [], pause: null, pauses: [], calc: { mode: 'manual', perWeek: 14, g: .8, price: 5 }, cut: 25 });
export let S = blank();
export let persistent = true;

const num = (v, d, lo = 0, hi = 1e6) => Number.isFinite(+v) && v !== null && v !== '' ? Math.min(hi, Math.max(lo, +v)) : d;
const str = (v, n) => String(v ?? '').slice(0, n);
/** Limpa qualquer estado vindo de fora (backup, versão antiga) antes de usar. */
export function clean(raw) {
  const b = blank(); if (!raw || typeof raw !== 'object' || !Array.isArray(raw.entries)) throw new Error('formato');
  const entries = raw.entries.filter(e => e && ['sessao', 'compra'].includes(e.kind) && Number.isFinite(+e.at) && +e.g > 0).map(e => ({
    id: str(e.id, 40).replace(/[^\w-]/g, '') || uid(), kind: e.kind, at: +e.at, g: num(e.g, 1, .01, 1e5), type: str(e.type, 20), strain: str(e.strain, 40), note: str(e.note, 280),
    ...(e.kind === 'compra' ? { price: num(e.price, 0) } : { vibe: Math.round(num(e.vibe, 4, 1, 5)), fx: (Array.isArray(e.fx) ? e.fx : []).slice(0, 12).map(x => str(x, 20)) }) }));
  const p = raw.pause, c = raw.calc || {};
  return { ...b, ready: !!raw.ready, demo: !!raw.demo, name: str(raw.name, 30), price: num(raw.price, b.price, .01), goal: num(raw.goal, b.goal), entries, cut: num(raw.cut, 25, 0, 100),
    pause: p && Number.isFinite(+p.start) ? { start: +p.start, goal: num(p.goal, 7, 1, 365) } : null,
    pauses: (Array.isArray(raw.pauses) ? raw.pauses : []).filter(x => x && +x.end >= +x.start).map(x => ({ start: +x.start, end: +x.end, goal: num(x.goal, 7, 1, 365) })),
    calc: { mode: c.mode === 'diario' ? 'diario' : 'manual', perWeek: num(c.perWeek, 14, 0, 1000), g: num(c.g, .8, 0, 100), price: num(c.price, 5, 0, 1e4) } };
}
export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
export function load() { try { const r = localStorage.getItem(KEY); if (r) S = clean(JSON.parse(r)); } catch { /* sem acesso ou corrompido: começa vazio */ } }
export function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); persistent = true; } catch { persistent = false; } }
export function replace(s) { S = s; save(); }

export function demo(now = Date.now()) {
  const s = { ...blank(), ready: true, demo: true, name: 'Visitante', price: 5, goal: 180 };
  let r = 42; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647, pick = a => a[Math.floor(rnd() * a.length)];
  const fx = ['Relaxado', 'Feliz', 'Criativo', 'Risada', 'Larica', 'Focado', 'Sono', 'Sociável'], hrs = [10, 14, 16, 17, 18, 19, 20, 20, 21, 21, 22, 23];
  for (let d = 29; d >= 0; d--) {
    const day = addDays(startOfDay(now), -d), wd = new Date(day).getDay(), n = Math.round(rnd() * 2 + (wd === 5 || wd === 6 ? 2 : .4));
    for (let i = 0; i < n; i++) { const at = day + pick(hrs) * 36e5 + Math.floor(rnd() * 60) * 6e4; if (at > now) continue;
      s.entries.push({ id: uid(), kind: 'sessao', at, g: Math.round((.4 + rnd() * .9) * 10) / 10, type: pick(['beck', 'beck', 'beck', 'beck', 'bong', 'vape']), strain: pick(['Prensado', 'Prensado', 'Flor']), vibe: pick([3, 4, 4, 5, 5]), fx: [...new Set([pick(fx), pick(fx)])], note: '' }); }
  }
  const m0 = new Date(now); m0.setDate(1); m0.setHours(12, 0, 0, 0);
  const first = Math.min(+m0, now - 6e4);
  s.entries.push({ id: uid(), kind: 'compra', at: addDays(startOfDay(now), -29) + 9 * 36e5, g: 25, price: 100, type: '', strain: 'Prensado', note: '' }, { id: uid(), kind: 'compra', at: first, g: 25, price: 120, type: '', strain: 'Prensado', note: '' });
  s.calc.mode = 'diario'; return s;
}
