const $ = s => document.querySelector(s);
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- opening the envelope ---------- */
const hero = $('.hero'), inside = $('#inside');
function openInvite(focus) {
  if (hero.classList.contains('is-open')) return;
  hero.classList.add('is-open');
  inside.inert = false;
  if (focus) $('#title').focus({ preventScroll: true });
}
inside.inert = true;
$('#open').addEventListener('click', () => openInvite(true));
addEventListener('scroll', () => scrollY > 8 && openInvite(false), { passive: true });
if (location.hash || scrollY > 8) openInvite(false);

/* ---------- the dress ---------- */
const COLORS = { bordeaux: '#7a1736', cobre: '#b5652b', rosa: '#d27f8e', esmeralda: '#11604d', 'azul-noite': '#223362', preto: '#262023', marfim: '#f6efe2' };
const PAPERS = { casamento: ['#f7dfdb', '#4a0b1e'], noiva: ['#ffffff', '#626d7b'], batizado: ['#dfeaf2', '#33546e'], comunhao: ['#f4ead0', '#6b4a12'], festa: ['#f3cfd2', '#1d1a3a'] };
const form = $('#form'), el = form.elements, svg = $('#dress');
$('#swatches').innerHTML = Object.entries(COLORS).map(([n, c], i) =>
  `<label title="${n.replace('-', ' ')}"><input type="radio" name="cor" value="${n}" aria-label="${n.replace('-', ' ')}" ${i ? '' : 'checked'}><i style="--c:${c}"></i></label>`).join('');

const target = () => {
  const L = { comprido: 612, midi: 490, curto: 395 }[el.comprimento.value], h = L - 250, k = el.corte.value;
  // half-widths at knee and hem, how full the hip is, and the slope at the knee
  const hemA = 58 + h * .34;
  const [knee, hem, hip, m] = k === 'a' ? [15 + hemA * .6, hemA, .42, (hemA - 37) / h * 45 * Math.min(1, h / 362)] : k === 'sereia' ? [48, 62 + h * .26, 1.15, -2] : [54, 56 + h * .02, .95, 0];
  const [sl, sw, puff] = { sem: [0, 0, 0], curtas: [.28, 20, 5], compridas: [1, 11, 2], balao: [.88, 9, 36] }[el.mangas.value];
  return { L, knee, hem, hip, m, sl, sw, puff };
};
const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
const mix = (a, b, t) => 'rgb(' + hex(a).map((v, i) => Math.round(v + (hex(b)[i] - v) * t)) + ')';

const TOPS = {
  v: 'M174 84 200 168 226 84 258 95Q240 130 251 170',
  barco: 'M154 90Q200 112 246 90L260 96Q244 130 251 170',
  quadrado: 'M163 86V134H237V86L255 91Q242 130 251 170',
  cai: 'M150 150Q176 120 200 146 224 120 250 150L251 170'
};
const TOPS_END = { v: 'Q160 130 142 95Z', barco: 'Q156 130 140 96Z', quadrado: 'Q158 130 145 91Z', cai: 'L150 150Z' };

function draw(p) {
  const c = COLORS[el.cor.value], dark = mix(c, '#2b0a14', c === COLORS.marfim ? .16 : .38), light = mix(c, '#ffffff', .16), line = mix(c, '#2b0a14', .55);
  const Y0 = 248, yk = Y0 + (p.L - Y0) * .58, N = 9, q = 45 * Math.min(1, (p.L - Y0) / 362);
  // one seam per fold, spreading from waist to hem
  const seam = i => { const t = i / N * 2 - 1, s = Math.sign(t) * Math.pow(Math.abs(t), .85); return { w: 200 + s * 37, k: 200 + s * p.knee, m: s * p.m, h: 200 + s * p.hem, y: p.L - 12 * t * t }; };
  const down = a => `C${a.w + (a.k - a.w) * p.hip} ${Y0 + q} ${a.k - a.m} ${yk - q} ${a.k} ${yk}S${a.h - (a.h - a.k) * .25} ${a.y - q} ${a.h} ${a.y}`;
  const up = a => `C${a.h - (a.h - a.k) * .25} ${a.y - q} ${a.k + a.m} ${yk + q} ${a.k} ${yk}S${a.w + (a.k - a.w) * p.hip} ${Y0 + q} ${a.w} ${Y0}`;
  let skirt = '';
  for (let i = 0; i < N; i++) {
    const a = seam(i), b = seam(i + 1), odd = i % 2;
    skirt += `<path d="M${a.w} ${Y0}${down(a)}Q${(a.h + b.h) / 2} ${(a.y + b.y) / 2 + (odd ? -9 : 10)} ${b.h} ${b.y}${up(b)}Z" fill="${odd ? dark : i === 2 || i === 4 ? light : c}" stroke="${odd ? dark : c}" stroke-width=".8"/>`;
  }
  let sleeves = '';
  if (p.sl > .04) {
    const x = 258 + 46 * p.sl, y = 118 + 215 * p.sl, w = p.sw;
    const d = `M245 95C${276 + p.puff * .5} 100 ${288 + p.puff} ${y - 70 * p.sl} ${x + w} ${y - 3}L${x - w} ${y + 5}C${x - w - p.puff * .55} ${y - 60 * p.sl} 252 192 243 172Z`;
    const cuff = p.puff > 12 ? `<path d="M${x - w} ${y + 5}L${x + w} ${y - 3}l3 13-${2 * w} 8z" fill="${c}"/>` : '';
    const fold = `<path d="M264 120Q${276 + p.puff * .6} ${y - 90 * p.sl} ${x} ${y - 6}" fill="none" stroke="${line}" stroke-width="1.2" opacity=".6"/>`;
    const one = `<path d="${d}" fill="${dark}"/>${cuff}${fold}`;
    sleeves = `<g>${one}</g><g transform="matrix(-1 0 0 1 400 0)">${one}</g>`;
  }
  const n = el.decote.value;
  const bodice = `<path d="${TOPS[n]}Q248 212 237 250H163Q152 212 149 170${TOPS_END[n]}" fill="${c}"/>
    <path d="M176 ${n === 'cai' ? 142 : 160}Q172 205 182 248M224 ${n === 'cai' ? 142 : 160}Q228 205 218 248" fill="none" stroke="${line}" stroke-width="1.2" opacity=".6"/>`;
  svg.innerHTML = `${sleeves}${skirt}${bodice}<path d="M162 243Q200 251 238 243L239 257Q200 265 161 257Z" fill="${dark}"/>`;
}
let cur = target(), raf;
function morph() {
  cancelAnimationFrame(raf);
  const from = { ...cur }, to = target(), t0 = performance.now(), D = reduce ? 1 : 520;
  const step = now => {
    const t = Math.min(1, Math.max(0, (now - t0) / D)), e = 1 - Math.pow(1 - t, 3);
    for (const k in to) cur[k] = from[k] + (to[k] - from[k]) * e;
    draw(cur);
    if (t < 1) raf = requestAnimationFrame(step);
  };
  raf = requestAnimationFrame(step);
}

/* ---------- the sentence ---------- */
const local = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
el.data.min = local(new Date());
const daysLeft = () => { if (!el.data.value) return null; const [y, m, d] = el.data.value.split('-'), n = new Date(); return Math.round((Date.UTC(y, m - 1, d) - Date.UTC(n.getFullYear(), n.getMonth(), n.getDate())) / 864e5); };
const label = s => s.selectedOptions[0].text;

function update(e) {
  if (e?.target === el.ocasiao) {
    if (el.ocasiao.value === 'noiva') el.cor.value = 'marfim';
    else if (el.cor.value === 'marfim') el.cor.value = 'bordeaux';
  }
  const strapless = el.decote.value === 'cai';
  if (strapless) el.mangas.value = 'sem';
  el.mangas.disabled = strapless;
  const [paper, liner] = PAPERS[el.ocasiao.value];
  hero.style.setProperty('--paper', paper); hero.style.setProperty('--liner', liner);
  $('#corNome').textContent = el.cor.value.replace('-', ' ');
  const n = daysLeft();
  $('#count').textContent = n === null ? 'Ainda sem data? Pode responder na mesma.' : n < 0 ? 'Essa data já passou. Escolha outra.' : n === 0 ? 'É hoje. Ligue-nos: 967 420 675.' : n === 1 ? 'Falta 1 dia.' : `Faltam ${n} dias.`;
  morph();
}
form.addEventListener('change', update);
form.addEventListener('submit', e => {
  e.preventDefault();
  const when = el.data.value ? ` no dia ${el.data.value.split('-').reverse().join('/')}` : '';
  const msg = `Olá WASS! Vou ${label(el.ocasiao)}${when} e imagino um vestido ${label(el.comprimento)}, ${label(el.corte)}, com decote ${label(el.decote)} e ${label(el.mangas)}, em ${el.cor.value.replace('-', ' ')}. Podemos marcar uma visita ao atelier?`;
  const url = 'https://wa.me/351967420675?text=' + encodeURIComponent(msg);
  window.open(url, '_blank', 'noopener');
});
update();

/* ---------- open or closed, Porto time ---------- */
const parts = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Lisbon', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date()).map(p => [p.type, p.value]));
const day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(parts.weekday), min = +parts.hour * 60 + +parts.minute;
const slots = d => d === 0 ? [] : d === 1 ? [[900, 1140]] : [[600, 810], [870, 1140]];
const h = m => `${Math.floor(m / 60)}h${m % 60 || ''}`;
const inNow = slots(day).find(([a, b]) => min >= a && min < b), next = slots(day).find(([a]) => a > min);
const nd = day === 6 || day === 0 ? 1 : day + 1;
$('#now').textContent = inNow ? `Aberto agora, até às ${h(inNow[1])}.` : next ? `Fechado agora. Abre hoje às ${h(next[0])}.` : `Fechado agora. Abre ${day === 6 ? 'segunda-feira' : 'amanhã'} às ${h(slots(nd)[0][0])}.`;
const today = f => new Intl.DateTimeFormat('pt-PT', { timeZone: 'Europe/Lisbon', ...f }).format(new Date());
$('#markDay').textContent = today({ day: '2-digit', month: '2-digit' }).replace('/', '.');
$('#markYear').textContent = today({ year: 'numeric' });
