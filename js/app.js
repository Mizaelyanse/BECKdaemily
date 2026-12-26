import * as C from './calc.js';
import { scene, plant, icon, LOGO, FOODS, nearest } from './art.js';
import { S, load, save, replace, blank, clean, demo, uid, persistent } from './store.js';
import { drawStory } from './story.js';

const $ = (s, r = document) => r.querySelector(s), app = $('#app'), sheet = $('#sheet');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const nf = (v, d = 0, min = 0) => (Number.isFinite(v) ? v : 0).toLocaleString('pt-BR', { maximumFractionDigits: d, minimumFractionDigits: min });
const brl = (v, d) => { d ??= v % 1 && v < 1000 ? 2 : 0; return 'R$ ' + nf(v, d, d); };
const grams = g => g >= 1000 ? nf(g / 1000, 2) + ' kg' : nf(g, g < 100 ? 1 : 0) + ' g';
const meters = m => m >= 1000 ? nf(m / 1000, 2) + ' km' : nf(m, m < 10 ? 1 : 0) + ' m';
const dt = (t, o) => new Date(t).toLocaleDateString('pt-BR', o), hm = t => new Date(t).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
const pl = (n, a, b) => `${nf(n)} ${Math.round(n) === 1 ? a : b}`;
const dayName = t => { const d = C.daysBetween(t, Date.now()); return d === 0 ? 'Hoje' : d === 1 ? 'Ontem' : dt(t, { weekday: 'long', day: 'numeric', month: 'long' }).replace(/^./, c => c.toUpperCase()); };
const ago = ms => { const m = Math.max(0, ms / 6e4); return m < 60 ? `${Math.floor(m)} min` : m < 2880 ? `${Math.floor(m / 60)} h` : `${Math.floor(m / 1440)} dias`; };
const WD = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
const TYPES = { beck: 'Baseado', blunt: 'Blunt', bong: 'Bong', pipe: 'Pipe', vape: 'Vaporizador', comida: 'Comestível', oleo: 'Extração', dab: 'Dab' };
const STRAINS = ['Prensado', 'Flor', 'Haxixe', 'Outro'], VIBES = ['Ruim', 'Fraca', 'Ok', 'Boa', 'Incrível'];
const FX = ['Relaxado', 'Feliz', 'Criativo', 'Risada', 'Larica', 'Focado', 'Sono', 'Sociável', 'Ansioso', 'Paranoia', 'Boca seca'];
const VIEWS = { inicio: ['Início', 'casa'], diario: ['Diário', 'diario'], ano: ['Ano', 'ano'], pausa: ['Pausa', 'pausa'], mais: ['Mais', 'mais'] };
const isBeck = e => e.type in TYPES;
let filter = 'tudo', shown = 40, food = 0, timer;

const price = () => C.avgPrice(S.entries, S.price);
/** Entrada do cálculo anual: ritmo do diário ou valores ajustados à mão. */
function calcIn() {
  const r = S.calc.mode === 'diario' && C.rhythm(S.entries);
  return r ? { perWeek: r.perWeek, g: r.g, price: price(), auto: r } : { ...S.calc };
}

/* ---------- Telas ---------- */
const hello = () => `<div class="hello"><div class="top">${LOGO} BECK Daemily</div><div class="txt"><h1>Que altura dá o seu ano de beck?</h1>
<p>Anote o que fuma e o que compra. O app soma gramas, reais e metros, e coloca seu ano ao lado do Cristo Redentor.</p>
<div class="acts"><button class="btn" data-act="start">Tenho 18 anos ou mais</button><button class="btn line" data-act="demo">Ver com exemplo</button></div>
<p class="fine">Seus registros ficam só neste navegador.</p></div><div class="art">${scene(46, { w: 440, h: 430, fmt: meters })}</div></div>`;

const demoBar = () => (S.demo ? `<div class="demo full"><span>Você está vendo dados de exemplo.</span><button class="link" data-act="start">Começar o meu</button></div>` : '') +
  (persistent ? '' : `<div class="demo full"><span>Este navegador não está guardando dados. Copie um backup em Mais antes de sair.</span></div>`);

function inicio() {
  const now = Date.now(), m = C.month(S.entries), h = new Date().getHours(), hi = h < 5 ? 'Boa madrugada' : h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite';
  const last = Math.max(0, ...C.sessions(S.entries).map(s => s.at).filter(t => t <= now)), st = C.stock(S.entries), y = C.year(calcIn()), pct = S.goal ? m.spent / S.goal : 0;
  const mes = dt(now, { month: 'long' });
  return `<header class="hero"><div class="bg">${scene(y.meters || 1, { w: 560, h: 380, labels: false, fmt: meters })}</div><div class="bar">${LOGO}<div class="hi"><span>${hi},</span><b>${esc(S.name || 'você')}</b></div>
<span class="pill">${icon(S.pause ? 'pausa' : 'relogio')}${S.pause ? 'Pausa: ' + ago(now - S.pause.start) : last ? 'Último há ' + ago(now - last) : 'Sem registros'}</span></div>
<p class="cap">Gasto em ${mes}</p><p class="big">${brl(m.spent, 0)}</p>
${S.goal ? `<div class="meter"><i style="width:${Math.min(100, pct * 100)}%"></i></div><p class="under"><span>${nf(pct * 100)}% do limite de ${brl(S.goal, 0)}</span><b>${pct > 1 ? 'Passou ' + brl(m.spent - S.goal, 0) : 'Restam ' + brl(S.goal - m.spent, 0)}</b></p>` : ''}</header>
<div class="body">${demoBar()}<div class="stackc"><section class="card rows">
<div><i class="tile">${icon('sacola')}</i><span>Comprado no mês</span><b>${grams(m.bought)}</b></div><div><i class="tile">${icon('beck')}</i><span>Sessões no mês</span><b>${m.count}</b></div>
<div><i class="tile">${icon('balanca')}</i><span>Preço médio por grama</span><b>${brl(price(), 2)}</b></div>${st === null ? '' : `<div><i class="tile">${icon('pote')}</i><span>Estoque estimado</span><b>${grams(st)}</b></div>`}</section>
<a class="cta deep" href="#ano" style="text-decoration:none">${icon('ano')}<span><b>${meters(y.meters)} por ano</b>No seu ritmo: ${grams(y.grams)} e ${brl(y.cost, 0)}</span>${icon('seta')}</a></div>
<div class="stackc"><section class="card">${bars30()}</section><button class="cta" data-act="story">${icon('camera')}<span><b>Criar card pro Story</b>Hoje, semana, mês ou ano</span>${icon('seta')}</button></div></div>`;
}

function bars30() {
  const d = C.daily(S.entries), max = Math.max(...d.map(x => x.g), .1), tot = C.sum(d, x => x.g);
  return `<h2>Últimos 30 dias</h2><p class="read" id="read30" data-d="Total: <b>${grams(tot)}</b> · média de <b>${grams(tot / 30)}</b> por dia">Total: <b>${grams(tot)}</b> · média de <b>${grams(tot / 30)}</b> por dia</p>
<div class="bars">${d.map(x => { const l = `${dt(x.at, { day: 'numeric', month: 'short' })}: ${grams(x.g)}, ${pl(x.n, 'sessão', 'sessões')}`; return `<button data-act="bar" aria-pressed="false" aria-label="${l}" data-l="${l}"><i style="height:${x.g / max * 100}%"></i></button>`; }).join('')}</div>
<div class="axis"><span>${dt(d[0].at, { day: 'numeric', month: 'short' })}</span><span>hoje</span></div>`;
}

function item(e) {
  const buy = e.kind === 'compra';
  return `<button class="item ${buy ? 'buy' : ''}" data-act="edit" data-id="${e.id}"><i class="tile">${icon(buy ? 'sacola' : isBeck(e) ? e.type : 'beck')}</i><span class="mid"><b>${buy ? 'Compra' : TYPES[e.type] || 'Sessão'} · ${grams(e.g)}</b><span>${esc([e.strain, buy ? brl(e.price / e.g, 2) + '/g' : e.fx.join(', '), e.note].filter(Boolean).join(' · '))}</span></span><span class="end">${buy ? `<b style="color:var(--ink)">${brl(e.price)}</b>` : icon('v' + e.vibe)}<span>${hm(e.at)}</span></span></button>`;
}

function diario() {
  const p = C.patterns(S.entries), has = C.sessions(S.entries).length, mw = Math.max(...p.week, 1), mh = Math.max(...p.hours, 1);
  const es = S.entries.filter(e => filter === 'tudo' || e.kind === filter).sort((a, b) => b.at - a.at);
  const groups = []; for (const e of es.slice(0, shown)) { const k = C.startOfDay(e.at); if (groups.at(-1)?.k !== k) groups.push({ k, es: [] }); groups.at(-1).es.push(e); }
  return `<div class="page"><h1 class="full">Diário</h1>${demoBar()}<div class="stackc">${has ? `<section class="card"><h2>Seus padrões</h2><p class="soft">Mais ativo: <b style="color:var(--ink)">${WD[p.topDay]}</b>. Pico: <b style="color:var(--ink)">${p.topHour}h</b></p>
<div class="week" role="img" aria-label="Sessões por dia da semana: ${p.week.map((n, i) => `${WD[i]} ${n}`).join(', ')}">${p.week.map((n, i) => `<div title="${WD[i]}: ${n}">${n}<i style="height:${n / mw * 70}%"></i>${WD[i].slice(0, 3)}</div>`).join('')}</div>
<div class="hours" role="img" aria-label="Sessões por hora do dia, pico às ${p.topHour}h">${p.hours.map((n, i) => `<i style="--v:${n / mh}" title="${i}h: ${n}"></i>`).join('')}</div><div class="axis"><span>0h</span><span>6h</span><span>12h</span><span>18h</span><span>23h</span></div></section>` : ''}</div>
<div><div class="chips" style="margin-bottom:14px">${[['tudo', 'Tudo'], ['sessao', 'Sessões'], ['compra', 'Compras']].map(([k, l]) => `<button data-act="filter" data-k="${k}" aria-pressed="${filter === k}">${l}</button>`).join('')}</div>
${groups.map(g => { const d = g.es.filter(e => e.kind === 'sessao'); return `<div class="day"><span>${dayName(g.k)}</span><span>${d.length ? grams(C.sum(d, e => e.g)) : ''}</span></div><div class="list">${g.es.map(item).join('')}</div>`; }).join('') || `<div class="card empty">${plant(.35)}<h2>Nada por aqui ainda</h2><p class="soft">Registre uma sessão ou uma compra para começar.</p><button class="btn" data-act="new">Registrar</button></div>`}
${es.length > shown ? `<button class="btn line wide" style="margin-top:12px" data-act="more">Mostrar mais</button>` : ''}</div></div>`;
}

const slider = (id, label, min, max, step, v, out) => `<div class="slide"><label for="${id}">${label}</label><output id="${id}-o" for="${id}">${out}</output><input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${v}" style="--p:${Math.min(100, (v - min) / (max - min) * 100)}%"></div>`;
function ano() {
  const i = calcIn(), auto = !!i.auto, has = C.sessions(S.entries).length;
  return `<div class="page"><h1 class="full">Seu ano de beck</h1>${demoBar()}<div class="poster" id="poster"></div><div class="stackc">
<section class="card"><h2>Seu ritmo</h2><div class="chips" style="margin:10px 0">${has ? `<button data-act="mode" data-k="diario" aria-pressed="${auto}">Do meu diário</button>` : ''}<button data-act="mode" data-k="manual" aria-pressed="${!auto}">Ajustar na mão</button></div>
<p class="small soft" id="src">${srcText(i)}</p>
${slider('c-week', 'Becks por semana', 1, 100, 1, i.perWeek, nf(i.perWeek, 1))}${slider('c-g', 'Gramas por beck', .1, 3, .1, i.g, grams(i.g))}${slider('c-price', 'Preço por grama', .5, 100, .5, i.price, brl(i.price, 2))}</section><section class="card nums" id="nums"></section></div>
<section class="card"><h2>Com esse dinheiro dava pra ter</h2><div class="eq" id="eq"></div><p class="small soft" style="margin-top:14px">Preços aproximados: pizza ${brl(C.PRICES.pizza)}, tanque de 50 L ${brl(C.PRICES.tanque)}, passagem nacional ${brl(C.PRICES.passagem)}, salário mínimo ${brl(C.PRICES.salario, 0)}.</p></section>
<section class="card save"><h2>E se fumasse menos?</h2>${slider('c-cut', 'Reduzir', 0, 100, 5, S.cut, S.cut + '%')}<p class="big" id="cut-v"></p><p id="cut-t"></p></section>
<button class="cta full" data-act="story" data-k="ano">${icon('camera')}<span><b>Postar meu ano</b>Card pronto em 1080 × 1920</span>${icon('seta')}</button></div>`;
}
const srcText = i => i.auto ? (i.auto.early ? `Projeção inicial, com só ${pl(i.auto.days, 'dia', 'dias')} de diário. Fica melhor depois de uma semana.` : `Média dos seus últimos ${i.auto.days} dias.`) : 'Arraste para simular qualquer ritmo.';
function paintYear() {
  const y = C.year(calcIn()), mk = nearest(Math.max(y.meters, .1)), r = y.meters / mk.h;
  $('#poster').innerHTML = scene(y.meters, { fmt: meters, h: 540, top: 205 }) + `<div class="over"><span>Enfileirados, dão</span><b>${meters(y.meters)}</b></div>`;
  $('#nums').innerHTML = [[brl(y.cost, 0), 'queimados por ano'], [grams(y.grams), 'de erva'], [nf(y.becks), 'becks'], [nf(y.hours) + ' h', `fumando, a ${C.BECK_MIN} min cada`], [nf(y.papers, 1), 'livretos de 32 sedas'], [nf(r, 1) + '×', `${mk.name} em altura`]].map(([v, l]) => `<div><b>${v}</b><span>${l}</span></div>`).join('');
  $('#eq').innerHTML = [['pizza', 'pizza', 'pizzas'], ['tanque', 'tanque cheio', 'tanques cheios'], ['aviao', 'passagem aérea', 'passagens aéreas', 'passagem'], ['carteira', 'salário mínimo', 'salários mínimos', 'salario']].map(([ic, a, b, k]) => { const n = y.cost / C.PRICES[k || ic], v = n < 10 ? Math.floor(n * 10) / 10 : Math.floor(n); return `<div><i class="tile">${icon(ic)}</i><div style="display:block"><b>${nf(v, 1)}</b><span>${v >= 2 || v === 0 ? b : a}</span></div></div>`; }).join('');
  $('#cut-v').textContent = brl(y.cost * S.cut / 100, 0);
  $('#cut-t').textContent = S.cut ? `no bolso por ano, com ${grams(y.grams * S.cut / 100)} a menos. Seriam ${nf(calcIn().perWeek * (1 - S.cut / 100), 1)} becks por semana.` : 'Arraste para ver quanto sobra.';
}

const STEPS = [[1, 'Primeiro dia', 'A vontade costuma vir em ondas curtas. Água, banho e caminhada ajudam a atravessar.'], [3, 'Dias mais chatos', 'Irritação, sono ruim e menos apetite costumam atingir o pico entre o 2º e o 6º dia.'], [7, 'Uma semana', 'Para a maioria, os sintomas começam a baixar. Sonhos muito vívidos são comuns.'], [14, 'Duas semanas', 'Sono e apetite tendem a se ajustar. A tolerância já caiu bastante.'], [28, 'Quatro semanas', 'Estudos com imagem cerebral indicam receptores CB1 perto do nível de quem não usa.']];
function pausa() {
  const p = S.pause, ms = p ? Date.now() - p.start : 0, d = ms / C.DAY, pr = p ? Math.min(1, d / p.goal) : 0, best = Math.max(C.longestGap(S.entries), ...S.pauses.map(x => x.end - x.start));
  return `<div class="page"><h1 class="full">Pausa</h1>${demoBar()}<section class="rest"><div class="pl">${plant(p ? pr : .12)}</div>${p ? `<p>${pr >= 1 ? 'Meta batida! Você está sem fumar há' : 'Sem fumar há'}</p><p class="time" id="clock" style="color:inherit"></p><div class="meter"><i style="width:${pr * 100}%"></i></div><p>Meta: ${pl(p.goal, 'dia', 'dias')}, até ${dt(p.start + p.goal * C.DAY, { day: 'numeric', month: 'long' })}</p><button class="btn line" style="margin-top:16px" data-act="endpause">Encerrar pausa</button>`
    : `<h2>Dar um tempo faz a planta crescer</h2><p style="margin-top:6px">Escolha uma meta. Se registrar uma sessão, a pausa termina sozinha.</p><div class="chips">${[1, 3, 7, 14, 30].map(n => `<label><input type="radio" name="goal" id="goal-${n}" value="${n}" ${n === 7 ? 'checked' : ''}>${pl(n, 'dia', 'dias')}</label>`).join('')}</div><button class="btn" data-act="pause">Começar agora</button>`}</section>
<div class="stackc"><section class="card"><h2>O que costuma acontecer</h2><ol class="steps">${STEPS.map(([n, t, x]) => `<li class="${p && d >= n ? 'on' : ''}"><i class="dot">${icon(p && d >= n ? 'check' : 'relogio')}</i><h3>${t}</h3><p>${x}</p></li>`).join('')}</ol><p class="small soft">Informação geral, varia de pessoa para pessoa e não substitui orientação médica.</p></section>
<section class="card rows"><div><i class="tile">${icon('pausa')}</i><span>Maior tempo sem fumar</span><b>${best ? ago(best) : '0 dias'}</b></div><div><i class="tile">${icon('check')}</i><span>Pausas que bateram a meta</span><b>${S.pauses.filter(x => x.end - x.start >= x.goal * C.DAY).length + (pr >= 1 ? 1 : 0)}</b></div></section>
<section class="card"><h2>Está difícil parar?</h2><p class="soft">O SUS atende de graça nos CAPS AD, sem encaminhamento. Para conversar a qualquer hora, o CVV atende no <a href="tel:188" style="color:inherit">188</a>.</p></section></div></div>`;
}

function badges() {
  const es = S.entries, m = C.month(es), gap = Math.max(C.longestGap(es), S.pause ? Date.now() - S.pause.start : 0, ...S.pauses.map(p => p.end - p.start)), days = new Set(es.map(e => C.startOfDay(e.at))).size;
  return [['diario', 'Primeira página', 'Fez o primeiro registro', es.length > 0], ['check', 'Caderninho em dia', 'Registrou em 7 dias diferentes', days >= 7], ['balanca', 'Contador', 'Anotou 2 compras', C.buys(es).length >= 2], ['carteira', 'Dentro do limite', 'Gasto do mês abaixo do limite', S.goal > 0 && C.buys(es).length > 0 && m.spent <= S.goal], ['relogio', 'Respirou', 'Ficou 24 h sem fumar', gap >= C.DAY], ['pausa', 'Broto', 'Pausa de 7 dias', gap >= 7 * C.DAY], ['oleo', 'Tolerância zerada', 'Pausa de 28 dias', gap >= 28 * C.DAY], ['v5', 'Crítico', 'Escreveu 5 observações', es.filter(e => e.note).length >= 5]];
}
function mais() {
  const b = badges();
  return `<div class="page"><h1 class="full">Mais</h1>${demoBar()}<div class="stackc"><section class="card wheel" id="wheel"><h2>Roleta da larica</h2><div class="food">${FOODS[food].svg}</div><p aria-live="polite" id="food"><b>${FOODS[food].name}</b></p><button class="btn" data-act="spin">Sortear larica</button></section>
<section class="card"><h2>Conquistas</h2><p class="soft">${b.filter(x => x[3]).length} de ${b.length}. Nenhuma premia fumar mais.</p><div class="badges">${b.map(([i, t, x, on]) => `<div class="badge ${on ? '' : 'off'}">${icon(i)}<b>${t}</b>${x}${on ? '' : ' (falta)'}</div>`).join('')}</div></section></div>
<div class="stackc"><section class="card"><h2>Perfil</h2><form class="form" id="profile">${profileFields()}<button class="btn dark">Salvar perfil</button></form></section>
<section class="card"><h2>Seus dados</h2><p class="soft">Ficam só neste navegador. Limpar o histórico apaga tudo, então guarde um backup.</p><div class="form"><div class="btns"><button class="btn dark" data-act="copy">Copiar backup</button><button class="btn line" data-act="savefile">Baixar backup</button></div>
<label class="field" for="bk">Restaurar backup<textarea id="bk" rows="3" placeholder="Cole aqui o texto do backup"></textarea></label><p class="err" id="bk-e" hidden></p><div class="btns"><button class="btn line" data-act="restore">Restaurar</button><button class="btn line" data-act="wipe">Apagar tudo</button></div></div></section></div>
<p class="small soft full">Para maiores de 18 anos. O BECK Daemily é um diário pessoal: não vende, não intermedeia e não incentiva o uso de nenhuma substância. As contas são estimativas (beck de ${C.BECK_M * 100} cm).</p></div>`;
}
const val = n => nf(n, 2).replace(/\./g, '');
const profileFields = () => `<label class="field" for="p-name">Nome ou apelido<input id="p-name" name="name" maxlength="30" autocomplete="nickname" value="${esc(S.demo ? '' : S.name)}"></label><div class="two"><label class="field" for="p-price">Preço por grama (R$)<input id="p-price" name="price" inputmode="decimal" value="${val(S.price)}"></label><label class="field" for="p-goal">Limite por mês (R$)<input id="p-goal" name="goal" inputmode="decimal" value="${val(S.goal)}"></label></div><p class="err" hidden></p>`;

function render(top) {
  clearInterval(timer);
  if (!S.ready) { app.innerHTML = hello(); return; }
  const v = VIEWS[location.hash.slice(1)] ? location.hash.slice(1) : 'inicio';
  app.innerHTML = `<div class="shell"><main>${{ inicio, diario, ano, pausa, mais }[v]()}</main></div><nav aria-label="Principal"><div class="lg">${LOGO}BECK Daemily</div>${Object.entries(VIEWS).map(([k, [l, i]]) => `<a href="#${k}" ${k === v ? 'aria-current="page"' : ''}>${icon(i)}${l}</a>${k === 'diario' ? `<button class="fab" data-act="new" aria-label="Registrar">${icon('plus')}<span>Registrar</span></button>` : ''}`).join('')}</nav>`;
  if (v === 'ano') paintYear();
  if (v === 'pausa' && S.pause) { const tick = () => { const s = Math.max(0, Math.floor((Date.now() - S.pause.start) / 1e3)), z = n => String(n).padStart(2, '0'), d = Math.floor(s / 86400); $('#clock').textContent = `${d ? d + 'd ' : ''}${z(Math.floor(s / 3600) % 24)}:${z(Math.floor(s / 60) % 60)}:${z(s % 60)}`; }; tick(); timer = setInterval(tick, 1000); }
  if (top) scrollTo(0, 0);
}

/* ---------- Folhas ---------- */
const title = t => `<div class="title"><h2 id="sheet-title">${t}</h2><button type="button" data-act="close" aria-label="Fechar">${icon('x')}</button></div>`;
const open = html => { sheet.innerHTML = html; if (!sheet.open) sheet.showModal(); sheet.scrollTop = 0; };
const local = t => { const d = new Date(t - new Date(t).getTimezoneOffset() * 6e4); return d.toISOString().slice(0, 16); };
const opts = (name, list, sel, multi) => list.map(([v, l], i) => `<label><input type="${multi ? 'checkbox' : 'radio'}" name="${name}" id="f-${name}-${i}" value="${esc(v)}" ${[].concat(sel).includes(v) ? 'checked' : ''}>${l}</label>`).join('');

function entrySheet(kind, e) {
  const last = C.sessions(S.entries).sort((a, b) => b.at - a.at)[0], buy = kind === 'compra';
  const d = e || { g: buy ? 25 : last?.g ?? .8, type: last?.type ?? 'beck', strain: last?.strain ?? 'Prensado', vibe: 4, fx: [], note: '' };
  const when = `<fieldset><legend>Quando</legend><div class="chips">${e ? '' : opts('now', [['1', 'Agora'], ['0', 'Outro horário']], '1')}</div><label class="field" for="f-at" id="at-w" ${e ? '' : 'hidden'} style="margin-top:8px"><input type="datetime-local" id="f-at" name="at" aria-label="Data e hora" max="${local(Date.now())}" value="${local(e?.at ?? Date.now())}"></label></fieldset>`;
  const strain = `<fieldset><legend>O que é</legend><div class="chips">${opts('strain', [...new Set([...STRAINS, d.strain].filter(Boolean))].map(s => [s, esc(s)]), d.strain)}</div></fieldset>`;
  const note = `<label class="field" for="f-note">Observação<input id="f-note" name="note" maxlength="280" value="${esc(d.note)}" placeholder="Opcional"></label>`;
  open(`<form class="sh" id="entry" data-kind="${kind}" data-id="${e?.id ?? ''}">${title(e ? (buy ? 'Editar compra' : 'Editar sessão') : 'Registrar')}
${e ? '' : `<div class="chips">${[['sessao', 'beck', 'Sessão'], ['compra', 'sacola', 'Compra']].map(([k, i, l]) => `<button type="button" data-act="kind" data-k="${k}" aria-pressed="${k === kind}">${icon(i)}${l}</button>`).join('')}</div>`}
${buy ? `<div class="two"><label class="field" for="f-g">Gramas<input id="f-g" name="g" inputmode="decimal" value="${e ? val(e.g) : ''}" placeholder="25"></label><label class="field" for="f-price">Total pago (R$)<input id="f-price" name="price" inputmode="decimal" value="${e ? val(e.price) : ''}" placeholder="120"></label></div>${strain}`
    : `<fieldset><legend>Como foi?</legend><div class="grid4">${Object.entries(TYPES).map(([k, l], i) => `<label class="pick"><input type="radio" name="type" id="f-type-${i}" value="${k}" ${d.type === k ? 'checked' : ''}>${icon(k)}${l}</label>`).join('')}</div></fieldset>
<div>${slider('f-g', 'Quantidade', .1, Math.max(5, d.g), .1, d.g, grams(d.g)).replace('id="f-g"', 'id="f-g" name="g"')}<div class="chips">${[.3, .5, .8, 1, 1.5, 2].map(g => `<button type="button" data-act="g" data-g="${g}">${grams(g)}</button>`).join('')}</div></div>
<fieldset><legend>Qual foi a vibe?</legend><div class="grid5">${VIBES.map((l, i) => `<label class="pick"><input type="radio" name="vibe" id="f-vibe-${i}" value="${i + 1}" ${d.vibe === i + 1 ? 'checked' : ''}>${icon('v' + (i + 1))}${l}</label>`).join('')}</div></fieldset>
<fieldset><legend>Efeitos</legend><div class="chips">${opts('fx', FX.map(x => [x, x]), d.fx, true)}</div></fieldset>${strain}`}
${when}${note}<p class="err" role="alert" hidden></p><div class="foot">${e ? `<button type="button" class="btn line del" data-act="del" aria-label="Apagar registro">${icon('lixo')}</button>` : ''}<button class="btn">${e ? 'Salvar mudanças' : buy ? 'Salvar compra' : 'Salvar sessão'}</button></div></form>`);
}

const story = { period: 'hoje', pal: 'noite', g: true, cost: false, name: true };
function storySheet(k) {
  if (k) story.period = k;
  open(`<div class="sh" id="story">${title('Card pro Story')}<canvas id="cv" width="1080" height="1920" role="img" aria-label="Prévia do card"></canvas>
<fieldset><legend>Período</legend><div class="chips">${opts('period', [['hoje', 'Hoje'], ['semana', '7 dias'], ['mes', 'Mês'], ['ano', 'Ano']], story.period)}</div></fieldset>
<fieldset><legend>Cenário</legend><div class="chips">${opts('pal', [['noite', 'Noite'], ['brasa', 'Brasa'], ['dia', 'Dia']], story.pal)}</div></fieldset>
<fieldset><legend>O que mostrar</legend><div class="chips">${opts('show', [['g', 'Gramas'], ['cost', 'Dinheiro'], ['name', 'Nome']], ['g', 'cost', 'name'].filter(x => story[x]), true)}</div></fieldset>
<p class="err" role="alert" hidden></p><div class="foot"><button class="btn" data-act="savestory">Salvar imagem</button></div></div>`);
  paintStory();
}
function paintStory() {
  const now = Date.now(), t0 = C.startOfDay(now), end = now + 1, P = { hoje: ['Hoje', t0], semana: ['7 dias', C.addDays(t0, -6)], mes: ['Mês', C.startOfMonth(now)] }[story.period];
  const t = P ? C.totals(S.entries, P[1], end, price()) : C.year(calcIn());
  const stats = [[nf(t.becks), Math.round(t.becks) === 1 ? 'beck' : 'becks'], story.g && [grams(t.grams), 'de erva'], story.cost && [brl(t.cost, 0), 'queimados']].filter(Boolean);
  return drawStory($('#cv'), { period: P ? P[0] : 'Ano', m: t.meters, stats, name: story.name && S.name, pal: story.pal, fmt: meters });
}

function toast(msg, undo) { const el = $('#toast'); el.innerHTML = `<div>${esc(msg)}${undo ? '<button>Desfazer</button>' : ''}</div>`; const kill = () => { el.innerHTML = ''; }; clearTimeout(toast.t); toast.t = setTimeout(kill, 6000); if (undo) $('button', el).onclick = () => { undo(); kill(); }; }
/** Aplica uma mudança com opção de desfazer. */
function commit(msg, fn) { const old = structuredClone(S); fn(); save(); render(); toast(msg, () => { replace(old); render(); }); }
const fail = (root, msg) => { const e = $('.err', root); e.textContent = msg; e.hidden = false; };

async function saveFile(filename, blob) {
  const dl = await Promise.race([window.claude?.use?.('downloads') ?? null, new Promise(r => setTimeout(r, 4000, null))]).catch(() => null);
  if (dl) return dl.save({ filename, data: blob });
  if (window.claude?.use) throw new Error('indisponível');
  const file = new File([blob], filename, { type: blob.type });
  if (matchMedia('(pointer:coarse)').matches && navigator.canShare?.({ files: [file] })) return navigator.share({ files: [file] });
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = filename; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1e4);
}
const backup = () => JSON.stringify(S);

/* ---------- Ações ---------- */
const ACT = {
  start() { open(`<form class="sh" id="onboard">${title('Seu ponto de partida')}<p class="soft">Dá pra mudar depois em Mais.</p>${profileFields()}<div class="foot"><button class="btn">Abrir meu diário</button></div></form>`); },
  demo() { replace(demo()); location.hash = 'inicio'; render(true); },
  close: () => sheet.close(), new: () => entrySheet('sessao'), kind: b => entrySheet(b.dataset.k), edit: b => { const e = S.entries.find(x => x.id === b.dataset.id); if (e) entrySheet(e.kind, e); },
  g(b) { const r = $('#f-g'); r.value = b.dataset.g; r.dispatchEvent(new Event('input', { bubbles: true })); },
  del() { const id = $('#entry').dataset.id; sheet.close(); commit('Registro apagado', () => { S.entries = S.entries.filter(e => e.id !== id); }); },
  filter(b) { filter = b.dataset.k; shown = 40; render(); }, more() { shown += 40; render(); },
  bar(b) { const on = b.getAttribute('aria-pressed') === 'true', r = $('#read30'); document.querySelectorAll('.bars button').forEach(x => x.setAttribute('aria-pressed', 'false')); b.setAttribute('aria-pressed', String(!on)); if (on) r.innerHTML = r.dataset.d; else r.textContent = b.dataset.l; },
  mode(b) { if (b.dataset.k === 'manual') { const { perWeek, g, price } = calcIn(); S.calc = { mode: 'manual', perWeek, g, price }; } else S.calc.mode = 'diario'; save(); render(); },
  story: b => storySheet(b.dataset.k),
  async savestory(b) { b.disabled = true; try { await paintStory(); const blob = await new Promise(r => $('#cv').toBlob(r, 'image/png')); await saveFile('beck-daemily.png', blob); } catch (e) { if (e?.name !== 'AbortError' && $('#story')) fail($('#story'), 'Não deu para salvar aqui. Tire um print da prévia.'); } b.disabled = false; },
  pause() { const g = +$('input[name=goal]:checked').value; commit('Pausa iniciada', () => { S.pause = { start: Date.now(), goal: g }; }); },
  endpause() { commit('Pausa encerrada', () => { S.pauses.push({ ...S.pause, end: Date.now() }); S.pause = null; }); },
  spin(b) { const w = $('#wheel'); b.disabled = true; w.classList.add('go'); const next = (food + 1 + Math.floor(Math.random() * (FOODS.length - 1))) % FOODS.length; let n = 0; const t = setInterval(() => { if (!w.isConnected) { clearInterval(t); food = next; return; } const f = n++ < 9 ? FOODS[n % FOODS.length] : FOODS[food = next]; $('.food', w).innerHTML = f.svg; if (n >= 10) { clearInterval(t); w.classList.remove('go'); $('#food').innerHTML = `<b>${f.name}</b>`; b.disabled = false; } }, 110); },
  async copy() { try { await navigator.clipboard.writeText(backup()); toast('Backup copiado'); } catch { $('#bk').value = backup(); $('#bk').select(); toast('Selecionado no campo abaixo. Copie de lá.'); } },
  async savefile() { try { await saveFile('beck-daemily-backup.json', new Blob([backup()], { type: 'application/json' })); } catch (e) { if (e?.name !== 'AbortError') toast('Não deu para baixar aqui. Use Copiar backup.'); } },
  restore() { let s; try { s = clean(JSON.parse($('#bk').value)); } catch { const e = $('#bk-e'); e.textContent = 'Esse texto não é um backup válido. Cole o conteúdo inteiro.'; e.hidden = false; return; } commit(`${pl(s.entries.length, 'registro restaurado', 'registros restaurados')}`, () => replace({ ...s, ready: true })); },
  wipe() { open(`<div class="sh">${title('Apagar tudo?')}<p>Isso apaga ${pl(S.entries.length, 'registro', 'registros')}, pausas e perfil deste navegador. Não dá para desfazer.</p><div class="foot"><button class="btn line" data-act="close">Cancelar</button><button class="btn" data-act="wipeok">Apagar tudo</button></div></div>`); },
  wipeok() { sheet.close(); replace(blank()); history.replaceState(null, '', '#inicio'); render(true); },
};
document.addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (b) ACT[b.dataset.act]?.(b); else if (e.target === sheet) sheet.close(); });

document.addEventListener('input', e => {
  const t = e.target;
  if (t.type === 'range') {
    t.style.setProperty('--p', (t.value - t.min) / (t.max - t.min) * 100 + '%'); const v = +t.value, o = $(`#${t.id}-o`);
    if (t.id === 'f-g') o.textContent = grams(v);
    else if (t.id === 'c-cut') { S.cut = v; o.textContent = v + '%'; save(); paintYear(); }
    else { const { perWeek, g, price } = calcIn(), auto = S.calc.mode === 'diario'; S.calc = { mode: 'manual', perWeek, g, price, [{ 'c-week': 'perWeek', 'c-g': 'g', 'c-price': 'price' }[t.id]]: v }; o.textContent = t.id === 'c-week' ? nf(v) : t.id === 'c-g' ? grams(v) : brl(v, 2); save(); paintYear(); if (auto) { document.querySelectorAll('[data-act=mode]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.k === 'manual'))); $('#src').textContent = srcText({}); } }
  } else if (t.name === 'now') $('#at-w').hidden = t.value === '1';
  else if (t.closest('#story')) { if (t.name === 'show') story[t.value] = t.checked; else story[t.name] = t.value; paintStory(); }
});

function readProfile(f) {
  const d = new FormData(f), p = C.parseNum(d.get('price')), g = C.parseNum(d.get('goal') || '0');
  if (!(p > 0)) return fail(f, 'Informe um preço por grama maior que zero, como 5,00.'); if (!(g >= 0)) return fail(f, 'Informe um limite válido, ou 0 para não usar.');
  return { name: d.get('name').trim(), price: p, goal: g };
}
document.addEventListener('submit', e => {
  e.preventDefault(); const f = e.target;
  if (f.id === 'profile') { const p = readProfile(f); if (p) commit('Perfil salvo', () => Object.assign(S, p, p.name ? {} : { name: S.name })); }
  if (f.id === 'onboard') { const p = readProfile(f); if (p) { const b = blank(); replace({ ...(S.demo ? b : { ...b, ...S }), ...p, demo: false, ready: true, calc: { ...b.calc, price: p.price } }); sheet.close(); location.hash = 'inicio'; render(true); } }
  if (f.id === 'entry') {
    const d = new FormData(f), kind = f.dataset.kind, id = f.dataset.id, old = S.entries.find(x => x.id === id), g = kind === 'compra' ? C.parseNum(d.get('g')) : +d.get('g'), pr = C.parseNum(d.get('price'));
    if (!(g > 0)) return fail(f, 'Informe quantos gramas, como 25 ou 3,5.'); if (kind === 'compra' && !(pr >= 0)) return fail(f, 'Informe quanto pagou no total.');
    let at = Date.now(); if (old ? d.get('at') !== local(old.at) : d.get('now') !== '1') at = +new Date(d.get('at')); else if (old) at = old.at;
    if (!Number.isFinite(at)) return fail(f, 'Escolha a data e a hora.'); if (at > Date.now() + 6e4) return fail(f, 'Esse horário ainda não chegou.');
    const x = { id: id || uid(), kind, at, g, strain: d.get('strain') || '', note: d.get('note').trim(), type: d.get('type') || '', ...(kind === 'compra' ? { price: pr } : { vibe: +d.get('vibe'), fx: d.getAll('fx') }) };
    const ends = kind === 'sessao' && S.pause && at > S.pause.start; sheet.close();
    commit(ends ? 'Sessão salva. Sua pausa terminou.' : old ? 'Registro atualizado' : kind === 'compra' ? 'Compra salva' : 'Sessão salva', () => {
      S.entries = old ? S.entries.map(y => y.id === id ? x : y) : [...S.entries, x]; if (ends) { S.pauses.push({ ...S.pause, end: at }); S.pause = null; } if (!old && C.sessions(S.entries).length === 1) S.calc.mode = 'diario'; });
  }
});
addEventListener('hashchange', () => { if (sheet.open) sheet.close(); render(true); });

// Se a página recarregar com uma folha aberta, devolve o que estava sendo preenchido.
const hot = window.claude?.hot;
hot?.snapshot?.(() => { const f = $('#entry'); return sheet.open && f ? { kind: f.dataset.kind, id: f.dataset.id, vals: [...f.elements].filter(e => e.id).map(e => [e.id, /radio|checkbox/.test(e.type) ? e.checked : e.value]) } : {}; });
const boot = d => { load(); render(); if (d?.vals && S.ready) { entrySheet(d.kind, S.entries.find(e => e.id === d.id)); for (const [i, v] of d.vals) { const e = document.getElementById(i); if (!e) continue; if (typeof v === 'boolean') e.checked = v; else e.value = v; if (e.type === 'range' || (e.name === 'now' && v)) e.dispatchEvent(new Event('input', { bubbles: true })); } } };
hot?.ready ? hot.ready(boot) : boot(hot?.data);
