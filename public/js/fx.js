/* IRL Online: feedback layer.
   Synthesized sounds (no audio files), haptics, particles, floating numbers, toasts. */
'use strict';

function motionOK() {
  if (S && S.settings.motion === 'reduce') return false;
  if (S && S.settings.motion === 'full') return true;
  return !(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
}

/* ---------- Sound ---------- */
const SFX = (() => {
  let ctx = null, master = null;
  function ac() {
    if (!S || !S.settings.sound) return null;
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
      ctx = new AC(); master = ctx.createGain(); master.gain.value = 0.32; master.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  function tone(freq, dur, type, vol, when, slide) {
    const c = ac(); if (!c) return;
    const t = c.currentTime + (when || 0);
    const o = c.createOscillator(), g = c.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(freq * slide, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol || 0.4, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.03);
  }
  function noise(dur, vol, when, freq) {
    const c = ac(); if (!c) return;
    const t = c.currentTime + (when || 0);
    const len = Math.floor(c.sampleRate * dur), buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = c.createBufferSource(); src.buffer = buf;
    const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = freq || 1800;
    const g = c.createGain(); g.gain.value = vol || 0.2;
    src.connect(f); f.connect(g); g.connect(master); src.start(t);
  }
  return {
    unlock() { ac(); },
    check(combo) { const n = Math.min(14, Math.max(0, (combo || 1) - 1)); const f = 523.25 * Math.pow(2, n / 12); tone(f, 0.09, 'triangle', 0.5); tone(f * 1.5, 0.14, 'sine', 0.28, 0.05); },
    coin() { tone(1318.5, 0.07, 'square', 0.12); tone(1760, 0.13, 'square', 0.1, 0.06); },
    crit() { noise(0.12, 0.25, 0, 3000); tone(196, 0.3, 'sawtooth', 0.2, 0, 2.2); tone(880, 0.35, 'triangle', 0.3, 0.06); tone(1320, 0.3, 'sine', 0.2, 0.1); },
    level() { [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, 0.28, 'triangle', 0.38, i * 0.09)); tone(1318.5, 0.6, 'sine', 0.3, 0.38); tone(1567.98, 0.6, 'sine', 0.2, 0.42); },
    chest() { noise(0.35, 0.12, 0, 500); [783.99, 987.77, 1174.66, 1567.98].forEach((f, i) => tone(f, 0.22, 'sine', 0.3, 0.3 + i * 0.06)); },
    rare() { [1046.5, 1318.5, 1567.98, 2093].forEach((f, i) => tone(f, 0.25, 'triangle', 0.22, i * 0.05)); },
    achieve() { [659.25, 783.99, 987.77, 1318.5].forEach((f, i) => tone(f, 0.2, 'square', 0.1, i * 0.07)); tone(1318.5, 0.5, 'triangle', 0.25, 0.3); },
    tick() { tone(1900, 0.018, 'square', 0.06); },
    soft() { tone(392, 0.12, 'sine', 0.22); },
    undo() { tone(440, 0.1, 'sine', 0.2, 0, 0.6); },
    boss() { noise(0.6, 0.25, 0, 400); tone(98, 0.7, 'sawtooth', 0.25, 0, 0.5); [392, 523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, 0.3, 'triangle', 0.3, 0.4 + i * 0.08)); },
    spinEnd() { tone(880, 0.2, 'triangle', 0.3); tone(1174.66, 0.35, 'triangle', 0.3, 0.12); }
  };
})();

function buzz(p) { if (S && S.settings.haptics && navigator.vibrate) { try { navigator.vibrate(p); } catch (e) { /* unsupported */ } } }

/* ---------- Particles ---------- */
const FX = (() => {
  let cv = null, cx = null, parts = [], raf = 0, dpr = 1, W = 0, H = 0;
  const COLORS = ['#FFC94A', '#5CC8FF', '#B07CFF', '#4BE08A', '#FF86C8', '#FF9F43'];
  function init() {
    cv = document.getElementById('fx'); if (!cv) return; cx = cv.getContext('2d'); resize();
    addEventListener('resize', resize, { passive: true });
  }
  function resize() { if (!cv) return; dpr = Math.min(2, window.devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + 'px'; cv.style.height = H + 'px'; }
  function loop() {
    cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.clearRect(0, 0, W, H);
    parts = parts.filter(p => p.life > 0);
    for (const p of parts) step(p);
    raf = parts.length ? requestAnimationFrame(loop) : 0;
    if (!raf) cx.clearRect(0, 0, W, H);
  }
  function go() { if (!raf && cx) raf = requestAnimationFrame(loop); }
  function step(p) {
    if (p.kind === 'coin') {
      p.t += 1 / p.dur; if (p.t >= 1) { p.life = 0; if (p.onArrive) p.onArrive(); return; }
      const t = p.t, e = t * t * (3 - 2 * t), u = 1 - e;
      const x = u * u * p.x0 + 2 * u * e * p.cx + e * e * p.x1, y = u * u * p.y0 + 2 * u * e * p.cy + e * e * p.y1;
      cx.globalAlpha = 1; cx.fillStyle = '#FFC94A'; cx.beginPath(); cx.arc(x, y, 5, 0, 6.283); cx.fill();
      cx.fillStyle = '#FFF2C2'; cx.beginPath(); cx.arc(x - 1.5, y - 1.5, 1.8, 0, 6.283); cx.fill();
      return;
    }
    p.vy += p.g; p.vx *= p.drag; p.vy *= p.drag; p.x += p.vx; p.y += p.vy; p.rot += p.vr; p.life -= 1;
    cx.globalAlpha = Math.max(0, Math.min(1, p.life / p.fade));
    cx.fillStyle = p.color;
    if (p.kind === 'confetti') { cx.save(); cx.translate(p.x, p.y); cx.rotate(p.rot); cx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h * Math.abs(Math.cos(p.rot * 1.7))); cx.restore(); }
    else { cx.beginPath(); cx.arc(p.x, p.y, p.r, 0, 6.283); cx.fill(); }
    cx.globalAlpha = 1;
  }
  return {
    init,
    confetti(x, y, n, colors) {
      if (!motionOK() || !cx) return; n = n || 90; const cs = colors || COLORS;
      for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (Math.random() - 0.5) * 1.6, v = 6 + Math.random() * 9; parts.push({ kind: 'confetti', x: x == null ? W / 2 : x, y: y == null ? H * 0.35 : y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 0.22, drag: 0.985, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.4, w: 6 + Math.random() * 6, h: 8 + Math.random() * 8, color: cs[i % cs.length], life: 110 + Math.random() * 50, fade: 40 }); }
      go();
    },
    burst(x, y, color, n) {
      if (!motionOK() || !cx) return; n = n || 14;
      for (let i = 0; i < n; i++) { const a = (i / n) * 6.283 + Math.random() * 0.4, v = 2 + Math.random() * 3.5; parts.push({ kind: 'spark', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 0.05, drag: 0.93, rot: 0, vr: 0, r: 1.5 + Math.random() * 2.2, color: color || pick(COLORS), life: 34 + Math.random() * 16, fade: 22 }); }
      go();
    },
    coins(x, y, target, n, onArrive) {
      if (!cx) { if (onArrive) onArrive(); return; }
      if (!motionOK() || !target) { if (onArrive) onArrive(); return; }
      const r = target.getBoundingClientRect(); const x1 = r.left + r.width / 2, y1 = r.top + r.height / 2;
      n = Math.min(10, n || 5); let arrived = 0;
      for (let i = 0; i < n; i++) {
        const sx = x + (Math.random() - 0.5) * 30, sy = y + (Math.random() - 0.5) * 20;
        parts.push({ kind: 'coin', x0: sx, y0: sy, x1, y1, cx: (sx + x1) / 2 + (Math.random() - 0.5) * 160, cy: Math.min(sy, y1) - 80 - Math.random() * 80, t: -i * 0.06, dur: 40 + Math.random() * 10, life: 1, onArrive: () => { arrived++; if (arrived === 1 || arrived === n) { target.classList.remove('bump'); void target.offsetWidth; target.classList.add('bump'); SFX.coin(); } if (arrived === n && onArrive) onArrive(); } });
      }
      go();
    }
  };
})();

/* ---------- Floating text ---------- */
let _floatStack = 0, _floatReset = 0;
function floatText(x, y, text, cls) {
  const layer = document.getElementById('floats'); if (!layer) return;
  const el = document.createElement('div');
  el.className = 'float-txt ' + (cls || '');
  el.textContent = text;
  clearTimeout(_floatReset); _floatReset = setTimeout(() => { _floatStack = 0; }, 400);
  const off = (_floatStack++ % 4) * 22;
  el.style.left = Math.max(40, Math.min(innerWidth - 40, x)) + 'px';
  el.style.top = (y - off) + 'px';
  layer.appendChild(el);
  el.addEventListener('animationend', () => el.remove());
  setTimeout(() => el.remove(), 2500);
}

/* ---------- Toasts ---------- */
function toast(o) {
  if (typeof o === 'string') o = { text: o };
  const box = document.getElementById('toasts'); if (!box) return;
  while (box.children.length >= 3) box.firstChild.remove();
  const el = document.createElement('div');
  el.className = 'toast ' + (o.kind || '') + (o.rarity ? ' r-' + o.rarity : '');
  el.setAttribute('role', 'status');
  const ic = document.createElement('span'); ic.className = 'toast-ic'; ic.textContent = o.icon || (o.kind === 'bad' ? '⚠️' : '✨');
  const tx = document.createElement('span'); tx.className = 'toast-tx'; tx.textContent = o.text;
  el.append(ic, tx);
  if (o.action) { const b = document.createElement('button'); b.className = 'toast-btn'; b.textContent = o.action.label; b.onclick = () => { o.action.fn(); el.remove(); }; el.append(b); }
  el.onclick = e => { if (e.target === el || e.target === tx || e.target === ic) el.remove(); };
  box.appendChild(el);
  setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 300); }, o.ms || 3400);
}
