// Card 1080×1920 para Story, desenhado em canvas.
import { scene, PALETTES } from './art.js';
export async function drawStory(cv, { period, m, stats, name, pal, fmt }) {
  const W = cv.width = 1080, H = cv.height = 1920, c = cv.getContext('2d'), p = PALETTES[pal];
  try { await Promise.all([document.fonts.load('800 100px "Darker Grotesque"'), document.fonts.load('600 40px Figtree')]); } catch { /* usa a fonte do sistema */ }
  const svg = scene(m, { pal, w: 400, h: 711, top: 262, base: 118, labels: false, fmt }).replace('<svg ', '<svg width="1080" height="1920" ');
  const img = new Image(); img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); await img.decode(); c.drawImage(img, 0, 0, W, H);
  const T = (s, x, y, f, col, al = 'left') => { c.font = f; c.fillStyle = col; c.textAlign = al; c.fillText(s, x, y); };
  const D = '"Darker Grotesque","Arial Narrow",sans-serif', B = 'Figtree,system-ui,sans-serif';
  const fit = (s, max, size, w, fam) => { do { c.font = `${w} ${size}px ${fam}`; } while (c.measureText(s).width > max && (size -= 4) > 20); return c.font; };
  T(name ? `${period} de ${name}` : period, 80, 200, fit(name ? `${period} de ${name}` : period, 920, 48, 600, B), p.soft);
  const h = fmt(m); T(h, 72, 400, fit(h, 940, 260, 800, D), p.ink); T('de beck enfileirado', 80, 478, `700 68px ${D}`, p.ink);
  const y = 1735, step = 920 / Math.max(1, stats.length), foot = pal === 'dia' ? '#fff' : p.ink;
  stats.forEach(([v, l], i) => { T(v, 80 + i * step, y, fit(v, step - 24, 104, 800, D), foot); T(l, 80 + i * step, y + 46, `500 34px ${B}`, foot); });
  T('BECK Daemily', 80, 1868, `800 44px ${D}`, foot); T('+18', 1000, 1868, `700 34px ${B}`, foot, 'right');
}
