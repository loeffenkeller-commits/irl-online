/* IRL Online: hand-built SVG charts with hover readouts.
   Palette for scenario lines was validated for color-vision deficiency on the dark surface. */
'use strict';

const CHART_COLORS = { peak: '#d28e05', expected: '#00a888', realistic: '#9887ef', collapse: '#eb6263' };
const SCENARIO_NAMES = { peak: 'Peak', expected: 'Current pace', realistic: 'Realistic', collapse: 'If you stop' };
const CHARTS = {};
let _chartSeq = 0;

function chartW(max) { return Math.round(Math.max(280, Math.min(max || 720, (document.getElementById('main') || document.body).clientWidth - 32))); }
function niceTicks(lo, hi, n) {
  const span = hi - lo || 1; const step0 = span / (n || 4); const mag = Math.pow(10, Math.floor(Math.log10(step0)));
  const step = [1, 2, 2.5, 5, 10].map(m => m * mag).find(s => s >= step0) || step0;
  const out = []; for (let v = Math.ceil(lo / step) * step; v <= hi + 1e-9; v += step) out.push(Math.round(v * 100) / 100);
  return out;
}
function regChart(spec) { const id = 'c' + (++_chartSeq); CHARTS[id] = spec; return id; }

/* ---------- Future Sight: rating history + four projected futures ---------- */
function chartFuture(hist, pr, opts) {
  opts = opts || {};
  const W = chartW(1100), H = opts.h || (innerWidth > 900 ? 300 : 260), L = 8, R = 74, T = 12, B = 26;
  const past = hist; const fut = pr.lines; const nPast = past.length - 1; const nFut = fut.expected.length - 1;
  const total = nPast + nFut; const pw = W - L - R, ph = H - T - B;
  const vals = past.map(p => p.r).concat(...Object.values(fut).map(l => l.map(p => p.r)));
  let lo = Math.max(0, Math.min(...vals) - 40), hi = Math.min(1000, Math.max(...vals) + 40);
  if (hi - lo < 160) { const mid = (hi + lo) / 2; lo = Math.max(0, mid - 80); hi = Math.min(1000, mid + 80); }
  const x = i => L + (total ? (i / total) * pw : pw / 2);
  const y = v => T + ph - ((v - lo) / (hi - lo)) * ph;
  let s = `<svg class="chart" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Life rating over time with four projected futures">`;
  // rank bands
  DATA.ranks.forEach((rk, i) => {
    const top = i + 1 < DATA.ranks.length ? DATA.ranks[i + 1].min : 1001;
    const a = Math.max(lo, rk.min), b = Math.min(hi, top);
    if (b <= a) return;
    s += `<rect x="${L}" y="${y(b).toFixed(1)}" width="${pw}" height="${(y(a) - y(b)).toFixed(1)}" fill="${i % 2 ? 'var(--chart-band-a)' : 'var(--chart-band-b)'}"/>`;
    if (y(a) - y(b) > 14) s += `<text x="${L + 6}" y="${(y(b) + 13).toFixed(1)}" class="c-band">${rk.name}</text>`;
  });
  // today line
  const xt = x(nPast);
  s += `<line x1="${xt}" x2="${xt}" y1="${T}" y2="${T + ph}" class="c-today"/>`;
  s += `<text x="${xt}" y="${H - 8}" class="c-axis" text-anchor="middle">Today</text>`;
  if (nPast > 0) s += `<text x="${L}" y="${H - 8}" class="c-axis">${nPast} days ago</text>`;
  s += `<text x="${L + pw}" y="${H - 8}" class="c-axis" text-anchor="end">+${nFut} days</text>`;
  // future lines (dashed = projection)
  const order = ['peak', 'expected', 'realistic', 'collapse'];
  for (const key of order) {
    const pts = fut[key].map((p, i) => x(nPast + i).toFixed(1) + ',' + y(p.r).toFixed(1)).join(' ');
    s += `<polyline points="${pts}" fill="none" stroke="${CHART_COLORS[key]}" stroke-width="2" stroke-dasharray="5 4" stroke-linecap="round" stroke-linejoin="round"/>`;
  }
  // past line
  if (past.length > 1) {
    const pts = past.map((p, i) => x(i).toFixed(1) + ',' + y(p.r).toFixed(1)).join(' ');
    s += `<polyline points="${pts}" fill="none" stroke="var(--ink)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`;
  }
  s += `<circle cx="${xt}" cy="${y(past[past.length - 1].r).toFixed(1)}" r="5" fill="var(--ink)" stroke="var(--chart-surface)" stroke-width="2"/>`;
  // end dots + labels with collision check
  const ends = order.map(k => ({ k, v: fut[k][nFut].r, yy: y(fut[k][nFut].r) })).sort((a, b) => a.yy - b.yy);
  let lastY = -99;
  for (const e of ends) {
    s += `<circle cx="${x(total).toFixed(1)}" cy="${e.yy.toFixed(1)}" r="4" fill="${CHART_COLORS[e.k]}" stroke="var(--chart-surface)" stroke-width="2"/>`;
    if (e.yy - lastY >= 15) { s += `<text x="${(x(total) + 8).toFixed(1)}" y="${(e.yy + 4).toFixed(1)}" class="c-end">${Math.round(e.v)}</text>`; lastY = e.yy; }
  }
  // hover bands
  const id = regChart({
    x: i => x(i),
    tip: i => {
      if (i <= nPast) { const p = past[i]; return { title: i === nPast ? 'Today (live)' : prettyDate(p.k, 'short'), rows: [{ label: 'Life rating', value: Math.round(p.r), color: 'var(--ink)' }].concat(p.score != null ? [{ label: 'Day score', value: p.score }] : []) }; }
      const j = i - nPast; const k = fut.expected[j].k;
      return { title: prettyDate(k, 'short') + ' (projected)', rows: order.map(key => ({ label: SCENARIO_NAMES[key], value: Math.round(fut[key][j].r), color: CHART_COLORS[key], dash: true })) };
    }
  });
  s += `<line class="xhair" data-xhair="${id}" x1="0" x2="0" y1="${T}" y2="${T + ph}" style="display:none"/>`;
  const bw = pw / Math.max(1, total);
  for (let i = 0; i <= total; i++) s += `<rect class="hit" data-chart="${id}" data-i="${i}" x="${(x(i) - bw / 2).toFixed(1)}" y="${T}" width="${Math.max(2, bw).toFixed(1)}" height="${ph}" fill="transparent"/>`;
  s += '</svg>';
  return s;
}

/* ---------- Daily score columns ---------- */
function chartScores(rows, opts) {
  opts = opts || {};
  const W = chartW(1100), H = opts.h || 190, L = 28, R = 8, T = 10, B = 22, pw = W - L - R, ph = H - T - B;
  const n = rows.length; const band = pw / Math.max(1, n); const bwid = Math.min(24, Math.max(3, band - 2));
  const y = v => T + ph - (v / 100) * ph;
  let s = `<svg class="chart" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Daily scores">`;
  for (const t of [0, 50, 100]) s += `<line x1="${L}" x2="${W - R}" y1="${y(t)}" y2="${y(t)}" class="c-grid"/><text x="${L - 6}" y="${y(t) + 4}" class="c-axis" text-anchor="end">${t}</text>`;
  const thr = S.settings.streakMin;
  s += `<line x1="${L}" x2="${W - R}" y1="${y(thr)}" y2="${y(thr)}" class="c-thr"/>`;
  rows.forEach((r, i) => {
    const cx = L + band * i + band / 2;
    if (r.rest) { s += `<rect x="${(cx - bwid / 2).toFixed(1)}" y="${(y(100)).toFixed(1)}" width="${bwid.toFixed(1)}" height="${ph.toFixed(1)}" class="c-rest" rx="3"/>`; }
    else if (r.score != null) {
      const top = y(r.score), h = Math.max(2, T + ph - top), rr = Math.min(4, bwid / 2, h);
      const fill = r.live ? 'var(--gold)' : 'var(--chart-bar)';
      s += `<path d="M${(cx - bwid / 2).toFixed(1)},${(T + ph).toFixed(1)} V${(top + rr).toFixed(1)} q0,-${rr} ${rr},-${rr} H${(cx + bwid / 2 - rr).toFixed(1)} q${rr},0 ${rr},${rr} V${(T + ph).toFixed(1)} Z" fill="${fill}"/>`;
    }
    if (n <= 14 || i % Math.ceil(n / 10) === 0 || i === n - 1) s += `<text x="${cx.toFixed(1)}" y="${H - 6}" class="c-axis" text-anchor="middle">${n <= 14 ? DAY_SHORT[weekday(r.k)].slice(0, 2) : keyToDate(r.k).getDate()}</text>`;
  });
  // 7-day average line
  const pts = []; rows.forEach((r, i) => { const win = rows.slice(Math.max(0, i - 6), i + 1).filter(x => !x.rest && x.score != null); if (win.length >= 3) pts.push((L + band * i + band / 2).toFixed(1) + ',' + y(avg(win.map(x => x.score))).toFixed(1)); });
  if (pts.length > 1) s += `<polyline points="${pts.join(' ')}" fill="none" stroke="var(--ink-2)" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>`;
  const id = regChart({ x: i => L + band * i + band / 2, tip: i => { const r = rows[i]; return { title: prettyDate(r.k, 'short') + (r.live ? ' (live)' : ''), rows: r.rest ? [{ label: 'Town day', value: 'paused' }] : [{ label: 'Score', value: r.score == null ? 'no data' : r.score + (r.grade ? ' (' + r.grade + ')' : ''), color: r.live ? 'var(--gold)' : 'var(--chart-bar)' }, { label: 'XP', value: fmt(r.xp || 0) }] }; } });
  s += `<line class="xhair" data-xhair="${id}" x1="0" x2="0" y1="${T}" y2="${T + ph}" style="display:none"/>`;
  rows.forEach((r, i) => { s += `<rect class="hit" data-chart="${id}" data-i="${i}" x="${(L + band * i).toFixed(1)}" y="${T}" width="${band.toFixed(1)}" height="${ph}" fill="transparent"/>`; });
  return s + '</svg>';
}

/* ---------- Yearly heatmap (GitHub-style) ---------- */
const HEAT = ['var(--heat-0)', 'var(--heat-1)', 'var(--heat-2)', 'var(--heat-3)', 'var(--heat-4)', 'var(--heat-5)'];
function heatBin(score) { if (score == null) return 0; if (score >= 90) return 5; if (score >= 70) return 4; if (score >= 55) return 3; if (score >= 40) return 2; return 1; }
function chartHeatmap(weeks) {
  weeks = weeks || 26;
  const t = today(); const start = addDays(weekStart(t), -7 * (weeks - 1));
  const cell = 13, gap = 3, L = 22, T = 16;
  const W = L + weeks * (cell + gap), H = T + 7 * (cell + gap);
  let s = `<svg class="chart heat" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Daily score heatmap">`;
  ['M', '', 'W', '', 'F', '', 'S'].forEach((d, i) => { if (d) s += `<text x="0" y="${T + i * (cell + gap) + 10}" class="c-axis">${d}</text>`; });
  const cells = []; let lastMonth = -1;
  for (let w = 0; w < weeks; w++) {
    const wk = addDays(start, w * 7); const m = keyToDate(wk).getMonth();
    if (m !== lastMonth) { s += `<text x="${L + w * (cell + gap)}" y="10" class="c-axis">${MONTHS[m].slice(0, 3)}</text>`; lastMonth = m; }
    for (let d = 0; d < 7; d++) {
      const k = addDays(wk, d); if (k > t) continue;
      const r = S.days[k]; const live = k === t; const sc = live ? computeScore(k).score : (r && r.sealed ? r.score : null);
      const rest = r ? !!(r.rest || r.restToken) : isRest(k);
      const xx = L + w * (cell + gap), yy = T + d * (cell + gap);
      cells.push({ k, sc, rest });
      s += `<rect x="${xx}" y="${yy}" width="${cell}" height="${cell}" rx="3" fill="${rest && sc == null ? 'transparent' : HEAT[heatBin(sc)]}" ${rest ? 'class="c-restcell"' : ''} ${live ? 'stroke="var(--gold)" stroke-width="1.5"' : ''}/>`;
      s += `<rect class="hit" data-chart="__ID__" data-i="${cells.length - 1}" x="${xx}" y="${yy}" width="${cell + gap}" height="${cell + gap}" fill="transparent"/>`;
    }
  }
  const id = regChart({ tip: i => { const c = cells[i]; return { title: prettyDate(c.k, 'short'), rows: [{ label: c.rest ? 'Town day' : 'Score', value: c.sc == null ? (c.rest ? 'paused' : 'no data') : c.sc }] }; } });
  return s.replace(/__ID__/g, id) + '</svg>';
}

/* ---------- Stat radar (hexagon) ---------- */
function chartRadar(levels, opts) {
  opts = opts || {};
  const size = opts.size || 260, c = size / 2, r = size / 2 - 38;
  const max = Math.max(5, ...levels.map(l => l.v)) ;
  const ang = i => -Math.PI / 2 + i * (Math.PI * 2 / levels.length);
  const pt = (i, f) => [c + Math.cos(ang(i)) * r * f, c + Math.sin(ang(i)) * r * f];
  let s = `<svg class="chart radar" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" role="img" aria-label="Stat levels">`;
  for (const f of [0.25, 0.5, 0.75, 1]) s += `<polygon points="${levels.map((_, i) => pt(i, f).map(n => n.toFixed(1)).join(',')).join(' ')}" class="c-ring"/>`;
  levels.forEach((_, i) => { const [x2, y2] = pt(i, 1); s += `<line x1="${c}" y1="${c}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" class="c-grid"/>`; });
  const poly = levels.map((l, i) => pt(i, Math.max(0.06, l.v / max)).map(n => n.toFixed(1)).join(',')).join(' ');
  s += `<polygon points="${poly}" fill="var(--gold)" fill-opacity="0.14" stroke="var(--gold)" stroke-width="2" stroke-linejoin="round"/>`;
  levels.forEach((l, i) => {
    const [px, py] = pt(i, Math.max(0.06, l.v / max)); s += `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="4" fill="${l.color}" stroke="var(--chart-surface)" stroke-width="2"/>`;
    const [lx, ly] = pt(i, 1.24);
    s += `<text x="${lx.toFixed(1)}" y="${(ly - 2).toFixed(1)}" class="c-rlabel" text-anchor="middle">${l.label}</text><text x="${lx.toFixed(1)}" y="${(ly + 12).toFixed(1)}" class="c-rval" text-anchor="middle">Lv ${l.v}</text>`;
  });
  return s + '</svg>';
}

/* ---------- Sparkline ---------- */
function sparkline(vals, opts) {
  opts = opts || {};
  const W = opts.w || 120, H = opts.h || 32, p = 4;
  const v = vals.map(x => (x == null ? null : +x)); const real = v.filter(x => x != null);
  if (real.length < 2) return `<svg class="spark" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"></svg>`;
  const lo = opts.min != null ? opts.min : Math.min(...real), hi = opts.max != null ? opts.max : Math.max(...real);
  const x = i => p + (i / (v.length - 1)) * (W - 2 * p), y = val => H - p - ((val - lo) / ((hi - lo) || 1)) * (H - 2 * p);
  let d = ''; v.forEach((val, i) => { if (val == null) return; d += (d && v[i - 1] != null ? ' L' : ' M') + x(i).toFixed(1) + ',' + y(val).toFixed(1); });
  let s = `<svg class="spark" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" aria-hidden="true">`;
  if (opts.target != null && opts.target >= lo && opts.target <= hi) s += `<line x1="${p}" x2="${W - p}" y1="${y(opts.target).toFixed(1)}" y2="${y(opts.target).toFixed(1)}" class="c-thr"/>`;
  s += `<path d="${d.trim()}" fill="none" stroke="${opts.color || 'var(--ink-2)'}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`;
  const li = v.length - 1 - [...v].reverse().findIndex(x => x != null);
  s += `<circle cx="${x(li).toFixed(1)}" cy="${y(v[li]).toFixed(1)}" r="3.5" fill="${opts.dot || 'var(--gold)'}" stroke="var(--chart-surface)" stroke-width="2"/>`;
  return s + '</svg>';
}

/* ---------- Goal timeline: ideal pace vs actual ---------- */
function chartGoal(g) {
  const W = chartW(640), H = 170, L = 40, R = 14, T = 14, B = 24, pw = W - L - R, ph = H - T - B;
  const start = g.startDate, end = g.dueDate; const span = Math.max(1, daysBetween(start, end));
  const pts = (g.log || []).map(l => ({ d: daysBetween(start, l.k), v: l.v })).filter(p => p.d >= 0);
  const vals = [g.startValue, g.targetValue].concat(pts.map(p => p.v));
  let lo = Math.min(...vals), hi = Math.max(...vals); if (hi === lo) hi = lo + 1;
  const pad = (hi - lo) * 0.08; lo -= pad; hi += pad;
  const x = d => L + (d / span) * pw, y = v => T + ph - ((v - lo) / (hi - lo)) * ph;
  let s = `<svg class="chart" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Goal progress against ideal pace">`;
  for (const t of niceTicks(lo, hi, 3)) s += `<line x1="${L}" x2="${W - R}" y1="${y(t).toFixed(1)}" y2="${y(t).toFixed(1)}" class="c-grid"/><text x="${L - 6}" y="${(y(t) + 4).toFixed(1)}" class="c-axis" text-anchor="end">${fmt(t)}</text>`;
  s += `<line x1="${x(0)}" y1="${y(g.startValue).toFixed(1)}" x2="${x(span)}" y2="${y(g.targetValue).toFixed(1)}" stroke="var(--ink-3)" stroke-width="2" stroke-dasharray="5 4"/>`;
  const td = clamp(daysBetween(start, today()), 0, span);
  s += `<line x1="${x(td).toFixed(1)}" x2="${x(td).toFixed(1)}" y1="${T}" y2="${T + ph}" class="c-today"/>`;
  const all = [{ d: 0, v: g.startValue }].concat(pts).sort((a, b) => a.d - b.d);
  if (all.length > 1) s += `<polyline points="${all.map(p => x(p.d).toFixed(1) + ',' + y(p.v).toFixed(1)).join(' ')}" fill="none" stroke="var(--gold)" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>`;
  const lastP = all[all.length - 1];
  s += `<circle cx="${x(lastP.d).toFixed(1)}" cy="${y(lastP.v).toFixed(1)}" r="4.5" fill="var(--gold)" stroke="var(--chart-surface)" stroke-width="2"/>`;
  s += `<text x="${L}" y="${H - 6}" class="c-axis">${prettyDate(start, 'short')}</text><text x="${W - R}" y="${H - 6}" class="c-axis" text-anchor="end">${prettyDate(end, 'short')}</text>`;
  return s + '</svg>';
}

/* ---------- Small bar series (vitals small multiples) ---------- */
function chartMini(rows, opts) {
  opts = opts || {};
  const W = opts.w || chartW(360), H = opts.h || 96, L = 4, R = 4, T = 8, B = 4, pw = W - L - R, ph = H - T - B;
  const n = rows.length, band = pw / Math.max(1, n), bw = Math.min(14, Math.max(2, band - 2));
  const max = Math.max(opts.target || 0, ...rows.map(r => r.v || 0)) || 1;
  const y = v => T + ph - (v / max) * ph;
  let s = `<svg class="chart mini" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(opts.label || 'Trend')}">`;
  s += `<line x1="${L}" x2="${W - R}" y1="${T + ph}" y2="${T + ph}" class="c-grid"/>`;
  if (opts.target) s += `<line x1="${L}" x2="${W - R}" y1="${y(opts.target).toFixed(1)}" y2="${y(opts.target).toFixed(1)}" class="c-thr"/>`;
  rows.forEach((r, i) => {
    if (!r.v) return; const cx = L + band * i + band / 2, top = y(r.v), h = T + ph - top, rr = Math.min(3, bw / 2, h);
    s += `<path d="M${(cx - bw / 2).toFixed(1)},${(T + ph).toFixed(1)} V${(top + rr).toFixed(1)} q0,-${rr} ${rr},-${rr} H${(cx + bw / 2 - rr).toFixed(1)} q${rr},0 ${rr},${rr} V${(T + ph).toFixed(1)} Z" fill="${opts.color || 'var(--chart-bar)'}"/>`;
  });
  const id = regChart({ x: i => L + band * i + band / 2, tip: i => ({ title: prettyDate(rows[i].k, 'short'), rows: [{ label: opts.label || 'Value', value: rows[i].v == null ? 'no data' : (opts.fmt ? opts.fmt(rows[i].v) : fmt(rows[i].v)), color: opts.color || 'var(--chart-bar)' }] }) });
  s += `<line class="xhair" data-xhair="${id}" x1="0" x2="0" y1="${T}" y2="${T + ph}" style="display:none"/>`;
  rows.forEach((r, i) => { s += `<rect class="hit" data-chart="${id}" data-i="${i}" x="${(L + band * i).toFixed(1)}" y="0" width="${band.toFixed(1)}" height="${H}" fill="transparent"/>`; });
  return s + '</svg>';
}

/* ---------- Tooltip wiring (one tooltip for all charts) ---------- */
function initChartTips() {
  const tip = document.getElementById('chart-tip'); if (!tip) return;
  let shown = null;
  function show(el, evt) {
    const spec = CHARTS[el.dataset.chart]; if (!spec) return;
    const i = +el.dataset.i; const data = spec.tip(i); if (!data) return;
    tip.textContent = '';
    const h = document.createElement('div'); h.className = 'tip-h'; h.textContent = data.title; tip.appendChild(h);
    for (const r of data.rows) {
      const row = document.createElement('div'); row.className = 'tip-r';
      const key = document.createElement('span'); key.className = 'tip-k' + (r.dash ? ' dash' : ''); if (r.color) key.style.background = r.color; else key.style.visibility = 'hidden';
      const v = document.createElement('b'); v.textContent = r.value;
      const l = document.createElement('span'); l.className = 'tip-l'; l.textContent = r.label;
      row.append(key, v, l); tip.appendChild(row);
    }
    tip.hidden = false;
    const svg = el.ownerSVGElement; const xh = svg && svg.querySelector('[data-xhair="' + el.dataset.chart + '"]');
    if (svg) svg.querySelectorAll('.xhair').forEach(l => { l.style.display = 'none'; });
    if (xh && spec.x) { const xx = spec.x(i); xh.setAttribute('x1', xx); xh.setAttribute('x2', xx); xh.style.display = ''; }
    const box = el.getBoundingClientRect(); const px = evt && evt.clientX != null ? evt.clientX : box.left + box.width / 2; const py = evt && evt.clientY != null ? evt.clientY : box.top;
    const tw = tip.offsetWidth, th = tip.offsetHeight;
    let left = px + 14; if (left + tw > innerWidth - 8) left = px - tw - 14; left = Math.max(8, left);
    let top = py - th - 12; if (top < 8) top = py + 18;
    tip.style.left = left + 'px'; tip.style.top = top + 'px';
    shown = el;
  }
  function hide() { tip.hidden = true; if (shown && shown.ownerSVGElement) shown.ownerSVGElement.querySelectorAll('.xhair').forEach(l => { l.style.display = 'none'; }); shown = null; }
  document.addEventListener('pointermove', e => { const el = e.target.closest && e.target.closest('.hit[data-chart]'); if (el) show(el, e); else if (shown) hide(); }, { passive: true });
  document.addEventListener('pointerdown', e => { const el = e.target.closest && e.target.closest('.hit[data-chart]'); if (el) show(el, e); else hide(); }, { passive: true });
  addEventListener('scroll', hide, { passive: true });
}
