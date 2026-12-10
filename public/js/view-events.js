/* IRL Online: weekly event screens (draw, poster, missions, scratch card, lore and quiz, passport)
   and the Heart path page. Every week carries its own palette, typeface and generated poster art. */
'use strict';

/* ================= Theme plumbing ================= */
const EV_FS = { play: 0.5, silicon: 0.68, sound: 0.74, cosmos: 0.6, make: 0.74, wild: 0.8, city: 1.05, canvas: 0.92, good: 0.92, water: 0.86 };
const _evFonts = {};
function evLoadFont(th) {
  if (!th || _evFonts[th.fontSpec]) return; _evFonts[th.fontSpec] = 1;
  const l = document.createElement('link'); l.rel = 'stylesheet';
  l.href = 'https://fonts.googleapis.com/css2?family=' + th.fontSpec + '&display=swap';
  document.head.appendChild(l);
}
function evVars(th) {
  const p = th.pal;
  const look = th.base ? (DATA.events.find(t => t.id === th.base) || th) : th;
  return `--ea:${p.a};--eb:${p.b};--ec:${p.c};--ebg:${p.bg};--ebg2:${p.bg2};--eink:${p.ink};--ef:'${th.font}';--efs:${(EV_FS[look.id] || look.fs || 1) * (th.custom && th.name.length > 16 ? 0.8 : 1)}`;
}
function evWord(th) { return th.name.replace(/^Week of /, ''); }
function evDaysText() { const d = evDaysLeft(); return d === 0 ? 'Last day' : (d + 1) + ' days left'; }

/* ================= Poster art (generated SVG, one look per week) ================= */
function evBlob(cx, cy, rad, r, k) {
  const pts = []; k = k || 9;
  for (let i = 0; i < k; i++) { const a = i / k * Math.PI * 2, rr = rad * (0.72 + r() * 0.5); pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]); }
  const mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  let d = 'M' + mid(pts[k - 1], pts[0]).map(v => v.toFixed(1)).join(' ');
  for (let i = 0; i < k; i++) { const p = pts[i], m = mid(p, pts[(i + 1) % k]); d += ` Q${p[0].toFixed(1)} ${p[1].toFixed(1)} ${m[0].toFixed(1)} ${m[1].toFixed(1)}`; }
  return d + 'Z';
}
function evGear(cx, cy, R, t) {
  const pts = [], r2 = R * 0.8;
  for (let i = 0; i < t; i++) {
    const a = i / t * Math.PI * 2, w = Math.PI / t;
    [[a - w * 0.55, r2], [a - w * 0.3, R], [a + w * 0.3, R], [a + w * 0.55, r2]].forEach(([g, rr]) => pts.push((cx + Math.cos(g) * rr).toFixed(1) + ' ' + (cy + Math.sin(g) * rr).toFixed(1)));
  }
  return 'M' + pts.join('L') + 'Z';
}
const EV_HEART = 'M0 4C0-1.5 7.5-3 8 3.2 8.5-3 16-1.5 16 4 16 10 8 13.5 8 18 8 13.5 0 10 0 4Z';
const EV_SPARK = 'M0-10C1 -2 2-1 10 0 2 1 1 2 0 10-1 2-2 1-10 0-2-1-1-2 0-10Z';
function evStars(r, n, cls) { let s = ''; for (let i = 0; i < n; i++) s += `<circle cx="${(r() * 400).toFixed(0)}" cy="${(r() * 240).toFixed(0)}" r="${(0.6 + r() * 1.6).toFixed(1)}" class="${cls || 'fi'}${i % 3 === 0 ? ' tw' : ''}" style="animation-delay:${(r() * 3).toFixed(2)}s" opacity="${(0.4 + r() * 0.6).toFixed(2)}"/>`; return s; }

const EV_ART = {
  film(r) {
    let s = '<g class="fa" opacity=".15"><polygon points="-30,240 118,-10 176,-10 30,240"/><polygon points="430,240 282,-10 224,-10 370,240"/></g>';
    s += '<g transform="rotate(-11 200 140)"><rect x="-60" y="104" width="520" height="72" class="fi" opacity=".08"/>';
    for (let x = -56; x < 460; x += 19) s += `<rect x="${x}" y="109" width="10" height="8" rx="2" class="fg"/><rect x="${x}" y="163" width="10" height="8" rx="2" class="fg"/>`;
    for (let x = -50; x < 460; x += 74) s += `<rect x="${x}" y="122" width="62" height="36" rx="3" class="fb" opacity=".55"/>`;
    s += '</g>';
    for (let i = 0; i < 24; i++) s += `<circle cx="${8 + i * 17}" cy="${(14 + Math.sin(i / 2.2) * 3).toFixed(1)}" r="3.4" class="fa tw" style="animation-delay:${(i % 5) * 0.28}s"/>`;
    return s;
  },
  flavor(r) {
    let s = '<circle cx="330" cy="40" r="96" class="fb" opacity=".15"/>';
    for (let i = 0; i < 46; i++) s += `<circle cx="${(r() * 400) | 0}" cy="${(r() * 240) | 0}" r="${(1 + r() * 2.8).toFixed(1)}" class="${['fa', 'fb', 'fc'][i % 3]}" opacity="${(0.25 + r() * 0.5).toFixed(2)}"/>`;
    s += '<path d="M200 252 m-104 -70 Q200 290 304 182 Z" class="fa"/><rect x="88" y="176" width="224" height="11" rx="5.5" class="fb"/>';
    s += '<path d="M236 160L330 64M252 166L344 74" class="si" stroke-width="5" stroke-linecap="round" opacity=".85"/>';
    for (let i = 0; i < 3; i++) s += `<path class="si rise" style="animation-delay:${i * 0.8}s" opacity=".5" fill="none" stroke-width="3.5" stroke-linecap="round" d="M${160 + i * 34} 160c-14-18 14-30 0-50c-14-18 14-30 0-50"/>`;
    return s;
  },
  silicon(r) {
    let s = '';
    for (let x = 0; x <= 400; x += 20) s += `<line x1="${x}" y1="0" x2="${x}" y2="240" class="sa" opacity=".07"/>`;
    for (let y = 0; y <= 240; y += 20) s += `<line x1="0" y1="${y}" x2="400" y2="${y}" class="sa" opacity=".07"/>`;
    const cx = 292, cy = 118;
    for (let i = 0; i < 18; i++) {
      const y0 = 10 + ((r() * 12) | 0) * 20, xm = 40 + ((r() * 9) | 0) * 20, ty = cy - 42 + (i % 9) * 10.5;
      const hot = i % 4 === 0;
      s += `<path d="M-4 ${y0}H${xm}V${ty.toFixed(0)}H${cx - 52}" class="${i % 3 ? 'sa' : 'sb'}${hot ? ' flow' : ''}" fill="none" stroke-width="${hot ? 2.6 : 1.6}" opacity="${hot ? 0.95 : 0.4}"/><circle cx="${xm}" cy="${y0}" r="3.2" class="fa" opacity=".85"/>`;
    }
    for (let j = 0; j < 7; j++) { const o = -36 + j * 12; s += `<rect x="${cx + o - 2}" y="${cy - 64}" width="4" height="12" class="fc" opacity=".7"/><rect x="${cx + o - 2}" y="${cy + 52}" width="4" height="12" class="fc" opacity=".7"/><rect x="${cx + 52}" y="${cy + o - 2}" width="12" height="4" class="fc" opacity=".7"/>`; }
    s += `<rect x="${cx - 52}" y="${cy - 52}" width="104" height="104" rx="10" class="fg2 sa" stroke-width="2.5"/><rect x="${cx - 30}" y="${cy - 30}" width="60" height="60" rx="5" class="fa pulse" opacity=".9"/>`;
    return s;
  },
  self(r) {
    let s = '<circle cx="292" cy="96" r="84" class="fa" opacity=".12"/><circle cx="292" cy="96" r="60" class="fa" opacity=".2"/><circle cx="292" cy="96" r="38" class="fa" opacity=".7"/>';
    s += '<path d="M-10 190 C80 150 150 170 220 186 S340 150 410 172 V250 H-10Z" class="fb" opacity=".3"/><path d="M-10 214 C70 190 160 204 240 214 S350 196 410 206 V250 H-10Z" class="fb" opacity=".6"/>';
    for (let i = 0; i < 9; i++) s += `<ellipse cx="${(30 + r() * 340).toFixed(0)}" cy="${(30 + r() * 130).toFixed(0)}" rx="${(6 + r() * 6).toFixed(1)}" ry="${(2.6 + r() * 2).toFixed(1)}" transform="rotate(${(r() * 180) | 0})" class="fc sway" style="animation-delay:${(r() * 3).toFixed(1)}s" opacity=".55"/>`;
    return s;
  },
  spark(r) {
    let s = '<circle cx="120" cy="150" r="78" class="sa" fill="none" stroke-width="2.5" opacity=".5"/><circle cx="190" cy="150" r="78" class="sb" fill="none" stroke-width="2.5" opacity=".5"/>';
    for (let i = 0; i < 16; i++) { const sc = (0.6 + r() * 1.8).toFixed(2); s += `<path d="${EV_HEART}" transform="translate(${(r() * 390) | 0} ${(r() * 220) | 0}) scale(${sc}) rotate(${((r() - 0.5) * 40) | 0})" class="${i % 2 ? 'fa' : 'fb'}${i % 3 === 0 ? ' tw' : ''}" style="animation-delay:${(r() * 2).toFixed(1)}s" opacity="${(0.35 + r() * 0.55).toFixed(2)}"/>`; }
    for (let i = 0; i < 7; i++) s += `<path d="${EV_SPARK}" transform="translate(${(r() * 400) | 0} ${(r() * 230) | 0}) scale(${(0.5 + r()).toFixed(2)})" class="fc tw" style="animation-delay:${(r() * 2).toFixed(1)}s"/>`;
    return s;
  },
  wild(r) {
    let s = evStars(r, 40) + '<circle cx="312" cy="62" r="26" class="fa"/>';
    s += '<polygon points="-10,190 70,92 140,170 220,70 310,176 410,104 410,250 -10,250" class="fb" opacity=".32"/>';
    s += '<polygon points="-10,214 90,140 170,204 260,128 350,210 410,168 410,250 -10,250" class="fb" opacity=".62"/>';
    for (let i = 0; i < 16; i++) { const x = 8 + i * 26 + (r() * 8 | 0), h = 26 + r() * 30; s += `<polygon points="${x},${236 - h} ${x - 11},236 ${x + 11},236" class="fg2"/>`; }
    return s;
  },
  sound(r) {
    let s = '<g class="spin-slow"><circle cx="300" cy="122" r="108" class="fg"/>';
    for (let i = 0; i < 10; i++) s += `<circle cx="300" cy="122" r="${100 - i * 7}" class="si" fill="none" opacity=".09"/>`;
    s += '<circle cx="300" cy="122" r="32" class="fa"/><path d="M300 90 A32 32 0 0 1 332 122" class="fc" opacity=".6"/><circle cx="300" cy="122" r="4" class="fg"/></g>';
    for (let i = 0; i < 14; i++) s += `<rect x="${16 + i * 13}" y="140" width="8" height="${60 + (i % 5) * 8}" rx="2" class="${i % 2 ? 'fb' : 'fa'} eq" style="animation-delay:${(i * 0.13).toFixed(2)}s" opacity=".85"/>`;
    s += '<path d="M0 70 Q25 40 50 70 T100 70 T150 70 T200 70" class="sb" fill="none" stroke-width="3" opacity=".8"/>';
    return s;
  },
  city(r) {
    let s = '<path d="M-10 70 H120 L170 30 H260" class="sb" fill="none" stroke-width="7" stroke-linecap="round" opacity=".9"/><path d="M40 -10 V40 L90 90 H250" class="sc" fill="none" stroke-width="7" stroke-linecap="round" opacity=".8"/>';
    [[120, 70], [170, 30], [40, 40], [90, 90], [200, 90]].forEach(([x, y]) => { s += `<circle cx="${x}" cy="${y}" r="6" class="fi" /><circle cx="${x}" cy="${y}" r="3" class="fg"/>`; });
    let x = -4;
    while (x < 404) {
      const w = 22 + (r() * 30 | 0), h = 50 + r() * 120;
      s += `<rect x="${x}" y="${(240 - h).toFixed(0)}" width="${w}" height="${h.toFixed(0)}" class="fg2"/>`;
      for (let wy = 240 - h + 8; wy < 230; wy += 12) for (let wx = x + 5; wx < x + w - 6; wx += 9) if (r() < 0.35) s += `<rect x="${wx}" y="${wy.toFixed(0)}" width="4" height="6" class="fa${r() < 0.2 ? ' tw' : ''}" style="animation-delay:${(r() * 3).toFixed(1)}s" opacity="${(0.5 + r() * 0.5).toFixed(2)}"/>`;
      x += w + 3;
    }
    return s;
  },
  canvas(r) {
    let s = `<path d="${evBlob(300, 80, 80, r)}" class="fa" opacity=".85"/><path d="${evBlob(90, 170, 70, r)}" class="fb" opacity=".8"/><path d="${evBlob(240, 196, 46, r)}" class="fc" opacity=".85"/>`;
    s += '<path d="M30 60 C110 20 170 120 250 70 S360 40 390 120" class="si" fill="none" stroke-width="14" stroke-linecap="round" opacity=".9"/>';
    for (let i = 0; i < 30; i++) s += `<circle cx="${(r() * 400) | 0}" cy="${(r() * 240) | 0}" r="${(1 + r() * 4).toFixed(1)}" class="${['fa', 'fb', 'fc', 'fi'][i % 4]}" opacity=".8"/>`;
    return s;
  },
  play(r) {
    let s = '';
    for (let y = 0; y < 240; y += 4) s += `<rect x="0" y="${y}" width="400" height="1" class="fi" opacity=".04"/>`;
    const heart = ['01100110', '11111111', '11111111', '01111110', '00111100', '00011000'];
    heart.forEach((row, j) => [...row].forEach((c, i) => { if (c === '1') s += `<rect x="${30 + i * 9}" y="${24 + j * 9}" width="8" height="8" class="fa"/>`; }));
    s += '<g class="fi" opacity=".9"><rect x="60" y="150" width="22" height="66"/><rect x="38" y="172" width="66" height="22"/></g>';
    s += '<circle cx="320" cy="176" r="20" class="fa"/><circle cx="370" cy="150" r="20" class="fb"/>';
    for (let i = 0; i < 26; i++) s += `<rect x="${((r() * 50) | 0) * 8}" y="${((r() * 30) | 0) * 8}" width="6" height="6" class="${i % 2 ? 'fc' : 'fb'} tw" style="animation-delay:${(r() * 3).toFixed(1)}s" opacity=".75"/>`;
    return s;
  },
  cosmos(r) {
    let s = evStars(r, 80);
    s += '<ellipse cx="290" cy="116" rx="150" ry="40" class="sa" fill="none" opacity=".18" transform="rotate(-14 290 116)"/>';
    s += '<circle cx="290" cy="116" r="54" class="fa"/><circle cx="306" cy="104" r="54" class="fg2" opacity=".35"/>';
    s += '<ellipse cx="290" cy="116" rx="92" ry="17" class="sc" fill="none" stroke-width="6" opacity=".9" transform="rotate(-14 290 116)"/>';
    s += '<path d="M150 16 L222 44" class="sb" stroke-width="2.5" stroke-linecap="round" opacity=".8"/><circle cx="222" cy="44" r="4" class="fb"/>';
    return s;
  },
  water(r) {
    let s = '<g class="fi" opacity=".06"><polygon points="60,0 110,0 30,240 -40,240"/><polygon points="190,0 230,0 200,240 130,240"/><polygon points="320,0 360,0 420,240 350,240"/></g>';
    const wave = (y, a) => `M-400 ${y} Q-350 ${y - a} -300 ${y} T-200 ${y} T-100 ${y} T0 ${y} T100 ${y} T200 ${y} T300 ${y} T400 ${y} T500 ${y} V260 H-400Z`;
    s += `<path d="${wave(150, 18)}" class="fb drift" opacity=".35"/><path d="${wave(178, 14)}" class="fa drift2" opacity=".5"/><path d="${wave(206, 10)}" class="fg2 drift" opacity=".9"/>`;
    for (let i = 0; i < 14; i++) s += `<circle cx="${(r() * 400) | 0}" cy="${(120 + r() * 110) | 0}" r="${(2 + r() * 5).toFixed(1)}" class="si rise" fill="none" style="animation-delay:${(r() * 4).toFixed(1)}s" opacity=".5"/>`;
    return s;
  },
  good(r) {
    let s = '';
    for (let i = 0; i < 24; i++) s += `<line x1="300" y1="116" x2="${(300 + Math.cos(i / 24 * 6.283) * 240).toFixed(0)}" y2="${(116 + Math.sin(i / 24 * 6.283) * 240).toFixed(0)}" class="sa" stroke-width="10" opacity=".05"/>`;
    s += '<g class="spin-slow">';
    for (let i = 0; i < 18; i++) s += `<ellipse cx="300" cy="64" rx="13" ry="34" class="fa" transform="rotate(${i * 20} 300 116)"/>`;
    s += '</g><circle cx="300" cy="116" r="36" class="fg2"/>';
    for (let i = 0; i < 26; i++) { const a = i * 2.4, d = 4 + i * 1.15; s += `<circle cx="${(300 + Math.cos(a) * d).toFixed(1)}" cy="${(116 + Math.sin(a) * d).toFixed(1)}" r="2.2" class="fb"/>`; }
    for (let i = 0; i < 8; i++) s += `<path d="${EV_HEART}" transform="translate(${(r() * 190) | 0} ${(20 + r() * 200) | 0}) scale(${(0.6 + r()).toFixed(2)})" class="fb tw" style="animation-delay:${(r() * 2).toFixed(1)}s" opacity=".7"/>`;
    return s;
  },
  ink(r) {
    let s = '<path d="M200 70 C160 52 100 50 54 62 V206 C100 194 160 196 200 214 Z" class="fi" opacity=".1"/><path d="M200 70 C240 52 300 50 346 62 V206 C300 194 240 196 200 214 Z" class="fi" opacity=".14"/>';
    s += '<path d="M200 70 V214" class="sa" stroke-width="2"/>';
    for (let i = 0; i < 9; i++) { s += `<path d="M72 ${88 + i * 13} Q130 ${82 + i * 13} 186 ${92 + i * 13}" class="sc" fill="none" opacity=".35" stroke-width="2"/><path d="M214 ${92 + i * 13} Q270 ${82 + i * 13} 328 ${88 + i * 13}" class="sc" fill="none" opacity="${i < 6 ? 0.35 : 0}" stroke-width="2"/>`; }
    s += '<path d="M360 10 C330 60 300 110 262 170" class="sa" fill="none" stroke-width="3" stroke-linecap="round"/><path d="M360 10 C380 30 372 70 330 92 C340 60 350 36 360 10Z" class="fa" opacity=".9"/>';
    for (let i = 0; i < 6; i++) s += `<path d="M0-8C3-2 5 1 5 4A5 5 0 0 1-5 4C-5 1-3-2 0-8Z" transform="translate(${(20 + r() * 360) | 0} ${(14 + r() * 50) | 0}) scale(${(0.8 + r()).toFixed(2)})" class="fb" opacity=".75"/>`;
    return s;
  },
  lab(r) {
    let s = '';
    for (let i = 0; i < 7; i++) { const x = 20 + i * 38, y = 190 + (i % 2) * 22; s += `<polygon points="${[0, 1, 2, 3, 4, 5].map(k => (x + Math.cos(k * 1.047) * 20).toFixed(1) + ',' + (y + Math.sin(k * 1.047) * 20).toFixed(1)).join(' ')}" class="sa" fill="none" stroke-width="2" opacity=".35"/>`; }
    s += '<g class="spin-slow">';
    [0, 60, 120].forEach((a, i) => { s += `<ellipse cx="290" cy="100" rx="90" ry="30" transform="rotate(${a} 290 100)" class="sb" fill="none" stroke-width="2.5" opacity=".85"/><circle cx="${(290 + Math.cos(a * 0.01745) * 90).toFixed(1)}" cy="${(100 + Math.sin(a * 0.01745) * 90).toFixed(1)}" r="6" class="fc"/>`; void i; });
    s += '</g><circle cx="290" cy="100" r="16" class="fa pulse"/>';
    s += '<path d="M70 30 h24 v40 l34 70 a10 10 0 0 1 -9 14 h-74 a10 10 0 0 1 -9 -14 l34 -70Z" class="sa" fill="none" stroke-width="3" opacity=".7"/><path d="M52 128 h60 l12 24 a6 6 0 0 1 -6 8 h-72 a6 6 0 0 1 -6 -8Z" class="fa" opacity=".6"/>';
    for (let i = 0; i < 6; i++) s += `<circle cx="${(70 + r() * 50) | 0}" cy="${(110 + r() * 40) | 0}" r="${(2 + r() * 3).toFixed(1)}" class="fi rise" style="animation-delay:${(r() * 3).toFixed(1)}s" opacity=".6"/>`;
    return s;
  },
  make(r) {
    let s = '';
    for (let x = 0; x <= 400; x += 16) s += `<line x1="${x}" y1="0" x2="${x}" y2="240" class="sb" opacity=".1"/>`;
    for (let y = 0; y <= 240; y += 16) s += `<line x1="0" y1="${y}" x2="400" y2="${y}" class="sb" opacity=".1"/>`;
    s += `<g class="spin-slow"><path d="${evGear(300, 104, 74, 14)}" class="fa"/><circle cx="300" cy="104" r="26" class="fg"/></g>`;
    s += `<g class="spin-rev"><path d="${evGear(196, 168, 44, 10)}" class="fb"/><circle cx="196" cy="168" r="14" class="fg"/></g>`;
    for (let i = 0; i < 40; i++) s += `<rect x="${10 + i * 10}" y="${i % 5 ? 228 : 220}" width="2" height="${i % 5 ? 12 : 20}" class="fi" opacity=".6"/>`;
    s += '<path d="M30 40 H150 M30 34 V46 M150 34 V46" class="sc" stroke-width="2" opacity=".7"/>';
    return s;
  }
};
const _evArtCache = {};
function evArtSvg(th) {
  if (_evArtCache[th.id]) return _evArtCache[th.id];
  const key = th.base || th.id, fn = EV_ART[key] || (DATA.evArt && DATA.evArt[key]); // a custom week borrows the art of the look it picked, laid out its own way
  const body = fn ? fn(seeded(hashStr(th.id))) : '';
  return (_evArtCache[th.id] = `<svg class="evart" viewBox="0 0 400 240" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${body}</svg>`);
}

/* ================= Poster and meter ================= */
function evLadder(pct) {
  const pos = v => Math.sqrt(Math.min(v, 1000) / 1000) * 100;
  return `<div class="evl" role="img" aria-label="${pct} percent of 1000">
    <div class="evl-track"><i class="evl-fill" style="width:${pos(pct).toFixed(1)}%"></i></div>
    ${DATA.evTiers.map(t => `<span class="evl-n ${pct >= t.pct ? 'on' : ''}" style="left:${pos(t.pct).toFixed(1)}%;--tc:${t.color}"><i></i><small>${t.pct}</small></span>`).join('')}
  </div>`;
}
function evNextText(th, pct) {
  const cur = evCur(), tiers = evTiersFor(cur);
  const i = tiers.findIndex(t => pct < t.pct);
  if (i < 0) return pct >= 1000 ? `Overdrive. ${fmt(pct - tiers[tiers.length - 1].pct)}% past ${tiers[tiers.length - 1].name}.` : '';
  const t = tiers[i];
  return `${fmt(t.pct - pct)}% to ${t.name}: ${th.ranks[i] || t.rank + ' of ' + (th.short || evWord(th))}`;
}
function evPoster(th, cur, mode) {
  const ed = cur ? cur.ed : 'standard', pct = cur ? evPct(cur) : 0, tier = evTierIdx(pct);
  const edName = DATA.evEditions[ed].name;
  return `<div class="evp evp-${mode} ed-${ed}" style="${evVars(th)}" data-evfont="${th.id}">
    <div class="evp-art">${evArtSvg(th)}</div><div class="evp-shine" aria-hidden="true"></div>
    <div class="evp-body">
      <div class="evp-top"><span class="evp-badge">${ed === 'standard' ? th.icon + ' This week' : '✦ ' + edName + ' edition'}</span>${cur && cur.saga ? `<span class="evp-badge saga">${cur.saga === 2 ? 'Saga, week 2' : 'Saga, week 1'}</span>` : ''}${cur ? `<span class="evp-days">${evDaysText()}</span>` : ''}</div>
      <p class="evp-pre">Week of</p><h2 class="evp-title">${esc(evWord(th))}</h2>
      ${mode === 'page' ? `<p class="evp-tag">${esc(th.tag)}</p>` : ''}
      ${cur ? `<div class="evp-meter"><div class="evp-pct"><b>${fmt(pct)}<small>%</small></b><span>${tier >= 0 ? esc(th.ranks[tier]) + '<em>' + DATA.evTiers[tier].name + '</em>' : 'Unranked'}</span></div>${evLadder(pct)}<p class="evp-next">${esc(evNextText(th, pct))}</p></div>` : ''}
    </div></div>`;
}

/* ================= Today cards ================= */
function evSuggest(th, cur, n) {
  const open = evMissions(th).filter(m => !cur.prog[m.id] || cur.prog[m.id] < m.n);
  const r = seeded(hashStr(today() + th.id)), out = [];
  const pool = open.filter(m => m.r === 'c' || m.r === 'r');
  while (out.length < n && pool.length) out.push(pool.splice(Math.floor(r() * pool.length), 1)[0]);
  return out;
}
function evTodayCard() {
  if (!S.events) return '';
  const cur = evCur();
  if (!cur) {
    const last = S.events.last && evTheme(S.events.last.theme);
    return `<button class="ev-sealed" data-act="go" data-tab="event"><span class="evs-deck" aria-hidden="true"><i></i><i></i><i></i></span><span class="evs-txt"><b>Draw this week's event</b><small>Three face-down cards. One becomes your whole week.</small>${last && S.events.last.wk === addDays(evWeekKey(), -7) ? `<small class="evs-last">Last week: ${esc(last.name)}, ${fmt(S.events.last.pct)}%</small>` : ''}</span>${ICON.chevron}</button>`;
  }
  const th = evTheme(cur.theme), k = today(), w = cur.wild[k];
  const sugg = evSuggest(th, cur, 2);
  return `<section class="ev-today" style="${evVars(th)}">
    <div class="evp-link" data-act="go" data-tab="event" role="link" tabindex="0" aria-label="Open ${esc(th.name)}">${evPoster(th, cur, 'today')}</div>
    <div class="evt-row">
      ${w ? '' : '<button class="evt-scratch" data-act="go" data-tab="event"><span aria-hidden="true">🎟️</span>Today\'s wildcard is waiting. Scratch it.</button>'}
      ${sugg.map(m => evRow(th, cur, m, true)).join('')}
    </div></section>`;
}
function heartTodayCard() {
  if (!S.heart) return '';
  const rk = heartRank(), wr = heartWeekReps(), goal = DATA.heart.repGoal, nx = heartNext();
  return `<section class="hp-mini">
    <button class="hpm-head" data-act="go" data-tab="heart"><span class="hpm-ic" aria-hidden="true">💗</span><span><span class="kicker">Heart path</span><b>${esc(rk.name)}</b><small>${wr} of ${goal} social reps this week</small></span>${ICON.chevron}</button>
    <div class="hpm-reps">${DATA.heart.reps.slice(0, 4).map(x => `<button class="chip" data-act="heart-rep" data-id="${x.id}" aria-label="Log: ${esc(x.name)}">${x.icon} ${esc(x.s)}</button>`).join('')}</div>
    ${nx ? `<p class="tiny-note">Next: ${esc(nx.t)}</p>` : ''}</section>`;
}

/* ================= Mission rows ================= */
function evRow(th, cur, m, mini) {
  const n = cur.prog[m.id] || 0, done = n >= m.n, R = DATA.evRarity[m.r], pts = evPts(m);
  const pips = m.n > 1 ? `<span class="evm-pips">${Array.from({ length: m.n }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</span>` : '';
  const check = m.lore ? `<button class="evm-check lore" data-act="ev-lore" aria-label="Read the lore">📖</button>`
    : `<button class="evm-check" data-act="ev-step" data-id="${m.id}" aria-label="${done ? 'Done' : m.n > 1 ? 'Add one' : 'Complete'}: ${esc(m.t)}">${done ? ICON.check : m.n > 1 ? `<span>${n}/${m.n}</span>` : ''}</button>`;
  return `<div class="evm r-${m.r}${done ? ' done' : ''}${m.wild ? ' wild' : ''}${mini ? ' mini' : ''}">
    ${check}<button class="evm-main" data-act="${m.lore ? 'ev-lore' : 'ev-open'}" data-id="${m.id}"><b>${esc(m.t)}</b>${mini ? '' : `<span class="evm-d">${esc(m.d)}</span>`}
    <span class="evm-meta"><i class="evm-r">${m.wild ? 'Wildcard' : R.name}</i><span>+${pts}%</span>${pips}${cur.notes && cur.notes[m.id] ? '<span aria-label="Has a note">📝</span>' : ''}</span></button></div>`;
}
const EV_GROUPS = [['c', 'Quick hits', 'Small, fun, doable today.'], ['r', 'Adventures', 'Worth planning a little for.'], ['e', 'Big swings', 'The stories you will tell.'], ['l', 'Legend tier', 'Almost nobody does these. That is the point.']];

/* ================= Event page ================= */
VIEWS.event = function () {
  const cur = evCur();
  if (!cur) return evDrawView();
  const th = evTheme(cur.theme); evLoadFont(th);
  const pct = evPct(cur), ed = evEdition(cur), k = today(), w = cur.wild[k];
  const wilds = Object.keys(cur.wild).sort().map(d => evFind(th, cur.wild[d].id)).filter(Boolean);
  const lore = evLoreMission(th), loreDone = !!cur.prog[lore.id];
  return `<div class="view evpage" style="${evVars(th)}">
    <header class="ev-nav"><button class="btn sm ghost" data-act="go" data-tab="today">← Today</button><button class="btn sm ghost" data-act="ev-passport">🗂️ Passport</button></header>
    ${evPoster(th, cur, 'page')}
    <div class="ev-stats">
      <div><b>${evDoneCount(cur)}</b><span>done</span></div>
      <div><b>${evDaysLeft() + 1}</b><span>${evDaysLeft() ? 'days left' : 'day left'}</span></div>
      <div><b>×${ed.mult}</b><span>${ed.name}</span></div>
      <div><b>${cur.jackpots || 0}</b><span>jackpots</span></div>
    </div>
    <section class="ev-sec"><h3 class="ev-h">Wildcards</h3><p class="ev-sub">A new one every day. Scratch it before midnight or it is gone. Wildcards are worth double.</p>
      ${w ? '' : `<div class="scratch" data-scratch="${k}"><div class="scratch-under"><span class="sc-q">?</span></div><canvas class="scratch-foil" aria-hidden="true"></canvas><button class="btn sm scratch-btn" data-act="ev-scratch-reveal">Reveal without scratching</button></div>`}
      ${wilds.length ? `<div class="evm-list">${wilds.map(m => evRow(th, cur, m)).join('')}</div>` : ''}
    </section>
    <section class="ev-sec ev-lorecard ${loreDone ? 'done' : ''}"><div class="elc-txt"><span class="ev-kick">Lore drop</span><h3 class="ev-h">${esc(th.lore.title)}</h3><p class="ev-sub">${th.lore.read}-minute read, then a five-question quiz. Pass for +80%, ace it for +40% more.</p></div>
      <button class="btn ${loreDone ? 'ghost' : 'gold'}" data-act="ev-lore">${loreDone ? (cur.perfect ? '📖 Reread' : '📖 Go for a perfect score') : '📖 Read the lore'}</button></section>
    ${EV_GROUPS.map(([r, name, sub]) => { const ms = evMissions(th).filter(m => m.r === r); return ms.length ? `<section class="ev-sec"><h3 class="ev-h">${name} <small>+${DATA.evRarity[r].pts}% each</small></h3><p class="ev-sub">${sub}</p><div class="evm-list">${ms.map(m => evRow(th, cur, m)).join('')}</div></section>` : ''; }).join('')}
    ${cur.saga === 2 ? `<section class="ev-sec ev-saga"><h3 class="ev-h">Saga, week two</h3><p class="ev-sub">Last week ended at ${fmt(cur.ch1.pct)}% and it all carried over. Every mission can be done again, and two saga medals open at 1500% and 2000%.</p></section>`
      : cur.saga === 1 ? `<section class="ev-sec ev-saga"><h3 class="ev-h">This is a saga</h3><p class="ev-sub">Next Monday you skip the draw. ${esc(evWord(th))} continues for a second week: missions reset so you can do them again, your percent carries over, and two saga medals open past Mythic.</p></section>`
      : `<section class="ev-sec ev-saga"><h3 class="ev-h">Want more of this week?</h3><p class="ev-sub">Turn it into a two-week saga. Next Monday you skip the draw and keep going with the same theme: every mission resets, your percent carries over, and two extra medals open at 1500% and 2000%.</p><button class="btn" data-act="ev-saga">${ic('loop')}Make it a two-week saga</button></section>`}
    <details class="ev-how"><summary>How weekly events work</summary>
      <p>Every Monday you draw one of three face-down cards, and that card is your week. Each mission adds percentage points. 100% clears the week. The ladder keeps going to Mythic at 1000%, and this week holds about ${fmt(evMaxPct(th))}% in total, so nobody is meant to finish everything. Do what you can, and learn something new on the way.</p>
      <p>Crossing each tier pays gems and a chest once. Gold and above adds the rank to your titles. Every finished mission has a small chance at a jackpot. The ${ed.name} edition multiplies XP and gems by ${ed.mult}.</p></details>
  </div>`;
};

ACT['ev-saga'] = () => confirmSheet('Make it a two-week saga?', 'Next Monday you skip the draw and this week keeps going for seven more days. Every mission resets so you can do it again, your percent carries over, and two saga medals open at 1500% and 2000%.', 'Make it a saga', () => { if (evMakeSaga()) { SFX.achieve(); toast({ text: 'Saga started. See you next week, same theme.', icon: '🔁', kind: 'good' }); render(); } });

/* ---------- the draw ---------- */
function evCardHtml(c, i, picked) {
  const th = evTheme(c.theme); evLoadFont(th);
  return `<div class="dcard ${picked === i ? 'flipped chosen' : picked != null ? 'flipped' : ''}" data-i="${i}">
    <button class="dc-inner" data-act="ev-pick" data-i="${i}" aria-label="Pick card ${i + 1}" ${picked != null ? 'disabled' : ''}>
      <span class="dc-back ${c.custom ? 'mine' : c.seasonal ? 'season' : ''}" aria-hidden="true"><span class="dc-sigil">${c.custom ? 'YOURS' : c.seasonal ? 'SEASON' : 'IRL'}</span></span>
      <span class="dc-front ed-${c.ed}" style="${evVars(th)}">${evArtSvg(th)}<span class="dc-shine"></span><span class="dc-txt"><small>${c.ed === 'standard' ? 'Week of' : '✦ ' + DATA.evEditions[c.ed].name}</small><b>${esc(evWord(th))}</b></span></span>
    </button></div>`;
}
function evDrawView() {
  const d = evDeal(), last = S.events.last && evTheme(S.events.last.theme);
  const reroll = S.inventory.reroll || 0;
  return `<div class="view drawpage">
    <header class="ev-nav"><button class="btn sm ghost" data-act="go" data-tab="today">← Today</button><button class="btn sm ghost" data-act="ev-passport">🗂️ Passport</button></header>
    <div class="draw-h"><p class="draw-kick">Week of ${prettyDate(evWeekKey(), 'short')}</p><h1>Pick a card</h1><p class="muted">One of these is your week. The other two vanish. Some cards are Foil, Prismatic or, once in a hundred draws, Mythic.</p></div>
    ${last && S.events.last.wk === addDays(evWeekKey(), -7) ? `<p class="draw-last">Last week: ${esc(last.name)}, ${fmt(S.events.last.pct)}%${S.events.last.tier >= 0 ? ', ' + DATA.evTiers[S.events.last.tier].name : ''}</p>` : ''}
    <div class="deck" id="deck">${d.cards.map((c, i) => evCardHtml(c, i, d.picked)).join('')}</div>
    <div class="draw-foot" id="draw-foot">${reroll ? `<button class="btn sm ghost" data-act="ev-redeal">🎲 Use a Reroll ticket for three new cards (${reroll} left)</button>` : ''}<button class="btn sm ghost" data-act="gm-week">${ic('spark')}Or make your own week with the AI game master</button></div>
  </div>`;
}
ACT['ev-pick'] = (el) => {
  const i = Number(el.dataset.i), d = evDeal(); if (d.picked != null) return;
  const cur = evPick(i); if (!cur) return;
  const deck = document.getElementById('deck'); const cards = deck ? Array.from(deck.querySelectorAll('.dcard')) : [];
  const th = evTheme(cur.theme), rare = cur.ed !== 'standard';
  SFX.chest(); buzz([10, 40, 10]);
  cards.forEach(c => c.querySelector('button').disabled = true);
  const mine = cards[i];
  if (mine) { mine.classList.add('chosen'); setTimeout(() => mine.classList.add('flipped'), 120); }
  setTimeout(() => {
    const r = mine ? mine.getBoundingClientRect() : { left: innerWidth / 2, top: innerHeight / 2, width: 0, height: 0 };
    FX.confetti(r.left + r.width / 2, r.top + r.height / 3, rare ? 160 : 90, [th.pal.a, th.pal.b, th.pal.c, '#FFFFFF']);
    if (rare) { SFX.rare(); buzz([20, 40, 20, 40, 80]); }
  }, 650);
  setTimeout(() => cards.forEach((c, j) => { if (j !== i) c.classList.add('flipped', 'missed'); }), 1300);
  setTimeout(() => {
    const foot = document.getElementById('draw-foot');
    if (foot) foot.innerHTML = `<p class="draw-result">${rare ? `<b class="ed-word ed-${cur.ed}">${DATA.evEditions[cur.ed].name}!</b> ${esc(DATA.evEditions[cur.ed].blurb)} ` : ''}Your week: <b>${esc(th.name)}</b>.</p><button class="btn gold wide big" data-act="ev-begin">Begin the week</button>`;
  }, 1700);
};
ACT['ev-begin'] = () => { renderNow(); window.scrollTo(0, 0); };
ACT['ev-redeal'] = () => { if (evRedeal()) { SFX.tick(); toast({ text: 'Fresh cards dealt.', icon: '🎲' }); renderNow(); } };

/* ---------- missions ---------- */
ACT['ev-step'] = (el, e) => {
  const id = el.dataset.id, cur = evCur(); if (!cur) return;
  const th = evTheme(cur.theme), m = evFind(th, id); if (!m) return;
  if ((cur.prog[id] || 0) >= m.n) { ACT['ev-open'](el); return; } // finished missions open instead of unchecking by accident
  const o = originOf(el, e), out = evStep(id, 1, o); if (!out) return;
  FX.burst(o.x, o.y, th.pal.a, out.done ? 22 : 10);
  if (out.done && out.gems) setTimeout(() => toast({ text: 'Legendary mission: +' + out.gems + ' gems', icon: '💎', kind: 'good' }), 400);
};
ACT['ev-open'] = (el) => {
  const cur = evCur(); if (!cur) return;
  const th = evTheme(cur.theme), m = evFind(th, el.dataset.id); if (!m) return;
  const n = cur.prog[m.id] || 0, done = n >= m.n, R = DATA.evRarity[m.r];
  const xp = Math.round(R.xp * (m.wild ? 1.5 : 1) * evEdition(cur).mult);
  openSheet({ title: esc(m.t), cls: 'ev-sheet',
    body: `<div class="evd r-${m.r}"><span class="evm-r">${m.wild ? 'Wildcard' : R.name}</span><p class="lead">${esc(m.d)}</p>
      <ul class="evd-facts"><li><b>+${evPts(m)}%</b> event progress</li><li><b>About ${xp} XP</b> plus gold${m.r === 'l' ? ' and gems' : ''}</li>${m.n > 1 ? `<li><b>${n} of ${m.n}</b> done</li>` : ''}</ul>
      <div class="btn-row">${m.n > 1 ? `<button class="btn" data-act="ev-sheet-step" data-id="${m.id}" data-d="-1" ${n ? '' : 'disabled'}>− One</button><button class="btn gold" data-act="ev-sheet-step" data-id="${m.id}" data-d="1" ${done ? 'disabled' : ''}>+ One</button>` : done ? `<button class="btn ghost" data-act="ev-sheet-step" data-id="${m.id}" data-d="-1">↩️ Undo</button>` : `<button class="btn gold" data-act="ev-sheet-step" data-id="${m.id}" data-d="1">✅ Done it</button>`}</div>
      <div class="field"><label for="ev-note">What happened? <span class="muted">(saved to your passport)</span></label><textarea id="ev-note" rows="3" maxlength="500" placeholder="Where you went, what you saw, who you met">${esc(cur.notes[m.id] || '')}</textarea></div></div>`,
    mount: sh => { sh.setAttribute('style', evVars(th)); const t = sh.querySelector('#ev-note'); let tm = 0; t.addEventListener('input', () => { clearTimeout(tm); tm = setTimeout(() => evSetNote(m.id, t.value), 400); }); },
    onClose: () => { const t = document.getElementById('ev-note'); if (t) evSetNote(m.id, t.value); render(); } });
};
ACT['ev-sheet-step'] = (el, e) => {
  const out = evStep(el.dataset.id, Number(el.dataset.d), originOf(el, e));
  if (out && out.done && Number(el.dataset.d) > 0) { const o = originOf(el, e); FX.burst(o.x, o.y, out.th.pal.a, 22); }
  const t = document.getElementById('ev-note'); if (t) evSetNote(el.dataset.id, t.value);
  closeSheet(); setTimeout(() => ACT['ev-open']({ dataset: { id: el.dataset.id } }), 240);
};

/* ---------- scratch card ---------- */
function evWildHtml(res, m) {
  return `<span class="sc-won"><span class="sc-r">${m.r === 'r' ? 'Rare wildcard' : 'Wildcard'}, double points</span><b>${esc(m.t)}</b><span>${esc(m.d)}</span><span class="sc-prize">+${res.gold} gold${res.gems ? ', +' + res.gems + ' gems' : ''}</span></span>`;
}
function initScratch(box) {
  if (box.dataset.ready) return; box.dataset.ready = '1';
  const cv = box.querySelector('canvas'), under = box.querySelector('.scratch-under');
  const cur = evCur(); if (!cur || !cv) return;
  const th = evTheme(cur.theme), dpr = Math.min(2, window.devicePixelRatio || 1);
  const W = box.clientWidth, H = box.clientHeight; cv.width = W * dpr; cv.height = H * dpr;
  const ctx = cv.getContext('2d'); ctx.scale(dpr, dpr);
  const g = ctx.createLinearGradient(0, 0, W, H); g.addColorStop(0, th.pal.a); g.addColorStop(0.5, th.pal.c); g.addColorStop(1, th.pal.b);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.globalAlpha = 0.18; ctx.fillStyle = '#fff'; for (let i = 0; i < 70; i++) ctx.fillRect(Math.random() * W, Math.random() * H, 2, 2);
  ctx.globalAlpha = 0.9; ctx.fillStyle = th.pal.bg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = `700 ${Math.max(15, Math.min(22, W / 16))}px ${getComputedStyle(document.documentElement).getPropertyValue('--font-display') || 'sans-serif'}`;
  ctx.fillText('Scratch for today\'s wildcard', W / 2, H / 2);
  ctx.globalAlpha = 1;
  let res = null, down = false, moves = 0, finished = false;
  const decide = () => {
    if (res) return; res = evScratch(); if (!res) return;
    const m = evFind(th, res.id); under.innerHTML = evWildHtml(res, m); SFX.tick();
  };
  const finish = () => {
    if (finished) return; finished = true; decide();
    cv.classList.add('gone'); const r = box.getBoundingClientRect();
    FX.burst(r.left + r.width / 2, r.top + r.height / 2, th.pal.a, 26); SFX.coin(); buzz([10, 30, 10]);
    if (res) toast({ text: `Wildcard revealed: +${res.gold} gold${res.gems ? ' and ' + res.gems + ' gems' : ''}`, icon: '🎟️', kind: 'good' });
    setTimeout(() => render(), 1400);
  };
  const scratchAt = (x, y) => { ctx.globalCompositeOperation = 'destination-out'; ctx.beginPath(); ctx.arc(x, y, 22, 0, 6.283); ctx.fill(); };
  const cleared = () => { const d = ctx.getImageData(0, 0, cv.width, cv.height).data; let n = 0, t = 0; for (let i = 3; i < d.length; i += 4 * 40) { t++; if (d[i] < 20) n++; } return n / t; };
  const pos = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  cv.addEventListener('pointerdown', e => { down = true; cv.setPointerCapture(e.pointerId); decide(); scratchAt(...pos(e)); });
  cv.addEventListener('pointermove', e => { if (!down || finished) return; scratchAt(...pos(e)); if (++moves % 8 === 0 && cleared() > 0.45) finish(); });
  cv.addEventListener('pointerup', () => { down = false; if (!finished && cleared() > 0.45) finish(); });
  box._finish = finish;
}
ACT['ev-scratch-reveal'] = (el) => { const box = el.closest('.scratch'); if (box && box._finish) box._finish(); };

/* ---------- lore and quiz ---------- */
let EVQ = null;
function evLoreBody(th) {
  return `<article class="lore-read"><p class="lore-kick">${th.icon} Lore drop, ${th.lore.read}-minute read</p><h2 class="lore-title">${esc(th.lore.title)}</h2>
    ${th.lore.body.map(p => `<p>${esc(p)}</p>`).join('')}
    ${th.lore.ai ? `<p class="ai-note">${ic('spark')}<span>Written by the AI game master${th.lore.checked ? ', then checked by a second AI pass' + (th.lore.dropped ? ' that removed ' + th.lore.dropped + ' question' + (th.lore.dropped > 1 ? 's' : '') + ' it could not confirm' : '') : ''}. It can still be wrong, so treat it as a starting point.</span></p>` : ''}
    <button class="btn gold wide big" data-act="ev-quiz-start">Take the quiz</button><p class="tiny-note">${th.lore.quiz.length - 1} of ${th.lore.quiz.length} passes. ${th.lore.quiz.length} of ${th.lore.quiz.length} is a perfect score. You can retake it.</p></article>`;
}
ACT['ev-lore'] = () => {
  const cur = evCur(); if (!cur) return; const th = evTheme(cur.theme); evLoadFont(th);
  openSheet({ title: `${th.icon} Lore`, cls: 'ev-sheet lore-sheet', full: true, body: evLoreBody(th), mount: sh => sh.setAttribute('style', evVars(th)) });
};
function evShuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
ACT['ev-quiz-start'] = () => {
  const th = evTheme(evCur().theme);
  EVQ = { th, i: 0, score: 0, picked: null, order: [], items: th.lore.quiz.map(q => q.order ? { q: q.q, order: q.order, shown: evShuffle(q.order.map((o, k) => k)) } : { q: q.q, opts: evShuffle(q.a.map((t, k) => ({ t, ok: k === q.c }))) }) };
  updateSheetBody(evQuizHtml());
};
function evQuizHtml() {
  const Q = EVQ, it = Q.items[Q.i], n = Q.items.length;
  const head = `<div class="quiz-h"><span>Question ${Q.i + 1} of ${n}</span><span>${'●'.repeat(Q.i)}${'○'.repeat(n - Q.i)}</span></div><h3 class="quiz-q">${esc(it.q)}</h3>`;
  if (!it.order) {
    const answered = Q.picked != null;
    return `<div class="quiz">${head}<div class="quiz-opts">${it.opts.map((o, k) => `<button class="quiz-opt ${answered ? (o.ok ? 'right' : k === Q.picked ? 'wrong' : 'dim') : ''}" data-act="ev-quiz-ans" data-k="${k}" ${answered ? 'disabled' : ''}>${esc(o.t)}</button>`).join('')}</div>
      ${answered ? `<p class="quiz-verdict">${it.opts[Q.picked].ok ? 'Correct.' : 'Not quite. The answer is highlighted.'}</p><button class="btn gold wide" data-act="ev-quiz-next">${Q.i + 1 < n ? 'Next question' : 'See results'}</button>` : ''}</div>`;
  }
  const checked = Q.checked;
  return `<div class="quiz">${head}<p class="muted">Tap the events from oldest to newest.</p><div class="quiz-tl">${it.shown.map(k => { const pos = Q.order.indexOf(k); return `<button class="tl-item ${pos >= 0 ? 'set' : ''} ${checked ? (Q.order.indexOf(k) === k ? 'right' : 'wrong') : ''}" data-act="ev-tl" data-k="${k}" ${checked || pos >= 0 ? 'disabled' : ''}><span class="tl-n">${pos >= 0 ? pos + 1 : ''}</span><span>${esc(it.order[k][1])}</span>${checked ? `<span class="tl-y">${esc(it.order[k][0])}</span>` : ''}</button>`; }).join('')}</div>
    ${checked ? `<p class="quiz-verdict">${Q.tlOk ? 'Perfect timeline.' : 'Close. The years show the real order.'}</p><button class="btn gold wide" data-act="ev-quiz-next">${Q.i + 1 < n ? 'Next question' : 'See results'}</button>` : `<div class="btn-row"><button class="btn ghost" data-act="ev-tl-reset" ${Q.order.length ? '' : 'disabled'}>Start over</button><button class="btn gold" data-act="ev-tl-check" ${Q.order.length === it.order.length ? '' : 'disabled'}>Check order</button></div>`}</div>`;
}
ACT['ev-quiz-ans'] = (el) => { if (!EVQ || EVQ.picked != null) return; EVQ.picked = Number(el.dataset.k); const ok = EVQ.items[EVQ.i].opts[EVQ.picked].ok; if (ok) { EVQ.score++; SFX.check(2); } else SFX.undo(); buzz(ok ? 12 : [20, 30, 20]); updateSheetBody(evQuizHtml()); };
ACT['ev-tl'] = (el) => { if (!EVQ) return; const k = Number(el.dataset.k); if (!EVQ.order.includes(k)) EVQ.order.push(k); SFX.tick(); updateSheetBody(evQuizHtml()); };
ACT['ev-tl-reset'] = () => { if (!EVQ) return; EVQ.order = []; updateSheetBody(evQuizHtml()); };
ACT['ev-tl-check'] = () => { if (!EVQ) return; EVQ.checked = true; EVQ.tlOk = EVQ.order.every((k, i) => k === i); if (EVQ.tlOk) { EVQ.score++; SFX.check(3); } else SFX.undo(); updateSheetBody(evQuizHtml()); };
ACT['ev-quiz-next'] = () => {
  if (!EVQ) return;
  EVQ.i++; EVQ.picked = null; EVQ.order = []; EVQ.checked = false;
  if (EVQ.i < EVQ.items.length) { updateSheetBody(evQuizHtml()); return; }
  const out = evQuizDone(EVQ.score, EVQ.items.length), th = EVQ.th;
  if (out.passed) { FX.confetti(null, innerHeight * 0.3, out.score === out.total ? 160 : 90, [th.pal.a, th.pal.b, th.pal.c]); SFX.level(); }
  updateSheetBody(`<div class="quiz-end"><div class="qe-score"><b>${out.score}</b><span>of ${out.total}</span></div>
    <h3>${out.score === out.total ? 'Perfect recall' : out.passed ? 'Lore unlocked' : 'So close'}</h3>
    <p class="muted">${out.passed ? (out.first ? `Lorekeeper: ${esc(th.lore.short)} is yours. +80% this week.` : 'Already unlocked this week.') : 'You need 4 of 5. The story is right above, and retakes are free.'}${out.perfectNew ? ` Perfect bonus: +40% and ${out.gems} gems.` : ''}</p>
    <div class="btn-row">${out.score < out.total ? '<button class="btn" data-act="ev-quiz-start">Try again</button>' : ''}<button class="btn gold" data-act="sheet-close">Done</button></div></div>`);
};

/* ---------- celebrations ---------- */
function evMedal(th, tier, size) {
  return `<span class="ev-medal" style="--tc:${tier.color};--ms:${size || 128}px;${evVars(th)}"><span>${th.icon}</span></span>`;
}
on('ev-tier', p => {
  celebrate(() => {
    evLoadFont(p.th); SFX.level(); buzz([30, 60, 30, 60, 90]);
    FX.confetti(null, null, p.i >= 3 ? 220 : 140, [p.tier.color, p.th.pal.a, p.th.pal.b, '#FFFFFF']);
    showOverlay(`<div class="ev-tier-ovl" style="${evVars(p.th)}">${evMedal(p.th, p.tier, 136)}<p class="kicker">${p.tier.name}, ${p.tier.pct}%</p><h2 class="evt-rank">${esc(p.rank)}</h2><p class="muted">${esc(p.th.name)}</p>
      <ul class="reward-list"><li><span>💎</span>+${p.gems} gems</li><li><span>🎁</span>${DATA.items[p.tier.chest].name}</li>${p.title ? `<li><span>🏷️</span>New title: ${esc(p.title)}</li>` : ''}</ul>
      <button class="btn gold wide" data-ovl-close>${p.i >= 4 ? 'Legendary' : 'Keep going'}</button></div>`, { cls: 'ovl-evtier' });
  });
});
on('ev-jackpot', p => {
  celebrate(() => {
    const icons = ['💎', p.th.icon, '🍀', '🪙', '⭐', '🎁'];
    const reel = i => `<span class="reel"><span class="reel-strip" style="animation-delay:${i * 0.25}s">${Array.from({ length: 14 }, (_, j) => `<i>${j === 13 ? '💎' : icons[(j + i * 2) % icons.length]}</i>`).join('')}</span></span>`;
    SFX.spinEnd ? SFX.spinEnd() : SFX.crit(); buzz([20, 20, 20, 20, 20, 60]);
    showOverlay(`<div class="jackpot" style="${evVars(p.th)}"><p class="kicker">Mission bonus</p><div class="reels">${reel(0)}${reel(1)}${reel(2)}</div><h2 class="jp-word">Jackpot</h2><p class="lead">+${p.gems} gems for finishing ${esc(p.m.t)}</p><button class="btn gold wide" data-ovl-close>Collect</button></div>`,
      { cls: 'ovl-jackpot', mount: () => setTimeout(() => { SFX.crit(); FX.confetti(null, innerHeight * 0.32, 150, ['#7CE7FF', '#FFFFFF', p.th.pal.a, '#FFC94A']); }, 1500) });
  });
});

/* ---------- passport ---------- */
ACT['ev-passport'] = () => {
  const E = evState();
  const stamps = DATA.events.map(th => {
    const b = E.best[th.id], seen = E.seen[th.id], curHere = E.cur && E.cur.theme === th.id, lore = E.lore[th.id];
    if (seen) evLoadFont(th);
    const tier = b ? b.tier : -1, t = tier >= 0 ? DATA.evTiers[tier] : null;
    return `<div class="stamp ${seen ? 'seen' : 'locked'}" style="${evVars(th)}${t ? ';--tc:' + t.color : ''}">${seen ? evArtSvg(th) : ''}<span class="st-txt"><b>${seen ? esc(evWord(th)) : '?'}</b><small>${curHere ? 'This week' : t ? t.name + ', ' + esc(th.ranks[tier]) : seen ? 'Played' : 'Not drawn yet'}</small></span>${lore ? '<span class="st-lore" title="Lore passed">📖</span>' : ''}</div>`;
  }).join('');
  const hist = E.history.slice().reverse().slice(0, 30).map(h => { const th = evTheme(h.theme); if (!th) return ''; const notes = Object.keys(h.notes || {}).map(id => { const m = evFind(th, id); return m ? `<li><b>${esc(m.t)}:</b> ${esc(h.notes[id])}</li>` : ''; }).join('');
    return `<li class="ph-row"><span class="ph-ic">${th.icon}</span><span class="ph-txt"><b>${esc(th.name)}</b><small>Week of ${prettyDate(h.wk, 'short')}, ${h.done} missions${h.ed !== 'standard' ? ', ' + DATA.evEditions[h.ed].name : ''}</small>${notes ? `<ul class="ph-notes">${notes}</ul>` : ''}</span><span class="ph-pct" style="--tc:${h.tier >= 0 ? DATA.evTiers[h.tier].color : 'var(--ink-3)'}">${fmt(h.pct)}%</span></li>`; }).join('');
  const customs = (E.customs || []).map(th => { const b = E.best[th.id], seen = E.seen[th.id], t = b && b.tier >= 0 ? DATA.evTiers[b.tier] : null; evLoadFont(th);
    return `<div class="stamp seen custom" style="${evVars(th)}${t ? ';--tc:' + t.color : ''}">${evArtSvg(th)}<span class="st-txt"><b>${esc(evWord(th))}</b><small>${E.cur && E.cur.theme === th.id ? 'This week' : E.queued === th.id ? 'Next week' : t ? t.name : seen ? 'Played' : 'Saved'}</small></span><span class="st-lore" title="Made by you and the AI game master">✨</span></div>`; }).join('');
  openSheet({ title: '🗂️ Passport', full: true, body: `<p class="muted">${Object.keys(E.seen).filter(id => DATA.events.some(t => t.id === id)).length} of ${DATA.events.length} weeks played, ${Object.keys(E.lore).length} lore badges.</p><div class="stamps">${stamps}${customs}</div>
    <div class="btn-row" style="margin-top:12px"><button class="btn sm" data-act="gm-week">${ic('spark')}${E.cur ? 'Make a custom week for next week' : 'Make my own week'}</button></div>${secH('Past weeks')}${hist ? `<ul class="ph-list">${hist}</ul>` : '<p class="muted">Your finished weeks will land here, with your notes.</p>'}` });
};

/* ================= Heart page ================= */
function heartPeopleSec() {
  const ppl = S.people.filter(p => typeof heartPerson === 'function' && heartPerson(p));
  return `<section class="ev-sec"><h3 class="ev-h">Your people</h3><p class="ev-sub">Anyone in your Party marked Crush, Dating or Partner shows up here. Dates and plans with them count as Heart reps.</p>
    ${ppl.length ? `<div class="hp-people">${ppl.map(p => { const last = p.log.find(l => l.note === 'Date'); return `<div class="hp-person"><button class="hpp-main" data-act="person-open" data-id="${p.id}"><span class="hpp-ava">${p.photo ? photoImg(p.photo, '', p.name) : esc(p.emoji || '🙂')}</span><span><b>${esc(p.name)}</b><small>${esc(p.relation)}${last ? ', last date ' + ago(last.at) : ''}</small></span></button>
      <div class="hpp-acts"><button class="btn sm" data-act="heart-date" data-id="${p.id}">💘 Date</button><button class="btn sm ghost" data-act="heart-plan" data-id="${p.id}">📅 Plans</button></div></div>`; }).join('')}</div>` : ''}
    <button class="btn sm ghost" data-act="person-new" data-rel="Crush">${ICON.plus}Add someone</button></section>`;
}
/* Date ideas: filter by cost and vibe, shuffle, save one as a quest */
const DATE_UI = { cost: 'any', vibe: 'any', seed: 0 };
function dateIdeas() {
  const list = (DATA.dateIdeas || []).filter(x => (DATE_UI.cost === 'any' || x.cost === DATE_UI.cost) && (DATE_UI.vibe === 'any' || x.vibe === DATE_UI.vibe));
  const r = seeded(hashStr(today() + DATE_UI.cost + DATE_UI.vibe) + DATE_UI.seed), pool = list.slice(), out = [];
  while (out.length < 3 && pool.length) out.push(pool.splice(Math.floor(r() * pool.length), 1)[0]);
  return out;
}
function dateIdeasSec() {
  const chip = (k, v, label) => `<button class="chip ${DATE_UI[k] === v ? 'on' : ''}" data-act="date-filter" data-k="${k}" data-v="${v}">${label}</button>`;
  const ideas = dateIdeas();
  return `<section class="ev-sec hp-dates" id="hp-dates"><h3 class="ev-h">Date ideas</h3><p class="ev-sub">For a first date, a fifth, or a friend you want to know better.</p>
    <div class="chips">${chip('cost', 'any', 'Any cost')}${chip('cost', 'free', 'Free')}${chip('cost', 'cheap', 'Cheap')}${chip('cost', 'treat', 'Treat')}</div>
    <div class="chips" style="margin-top:6px">${chip('vibe', 'any', 'Any vibe')}${chip('vibe', 'chill', 'Chill')}${chip('vibe', 'active', 'Active')}${chip('vibe', 'creative', 'Creative')}</div>
    <div class="date-list">${ideas.length ? ideas.map(x => `<div class="date-idea"><b>${esc(x.t)}</b><p>${esc(x.d)}</p><div class="di-meta"><span>${x.cost === 'free' ? 'Free' : x.cost === 'cheap' ? 'Cheap' : 'Treat'}</span><span>${x.vibe}</span><span>${x.when === 'any' ? 'Any time' : x.when === 'day' ? 'Daytime' : 'Evening'}</span><button class="btn sm ghost" data-act="date-save" data-t="${esc(x.t)}">Save as a quest</button></div></div>`).join('') : '<p class="muted">No ideas match both filters. Loosen one.</p>'}</div>
    <button class="btn sm" data-act="date-shuffle">${ic('loop')}Three more</button></section>`;
}
function refreshDates() { const s = document.getElementById('hp-dates'); if (s) s.outerHTML = dateIdeasSec(); }
ACT['date-filter'] = (el) => { DATE_UI[el.dataset.k] = el.dataset.v; DATE_UI.seed = 0; SFX.tick(); refreshDates(); };
ACT['date-shuffle'] = () => { DATE_UI.seed++; SFX.tick(); refreshDates(); };
ACT['date-save'] = (el) => { const x = (DATA.dateIdeas || []).find(i => i.t === el.dataset.t); if (!x) return; addTodo({ name: 'Date idea: ' + x.t, icon: '💘', stat: 'cha', diff: x.cost === 'treat' ? 'hard' : 'medium', notes: x.d }); toast({ text: 'Saved to your quests. Pick a day for it.', icon: '💘', kind: 'good' }); };

const HEART_TH = { id: 'heart', name: 'Heart path', font: 'Playfair Display', fontSpec: 'Playfair+Display:ital,wght@1,700;1,900', pal: { bg: '#170610', bg2: '#3B0B25', a: '#FF5C8A', b: '#FFB38A', c: '#FFE0EA', ink: '#FFEFF4' } };
function heartRing(frac, label) {
  const R = 46, C = 2 * Math.PI * R;
  return `<svg class="hp-ring" viewBox="0 0 110 110" role="img" aria-label="${esc(label)}"><circle cx="55" cy="55" r="${R}" class="hp-ring-bg"/><circle cx="55" cy="55" r="${R}" class="hp-ring-fg" opacity="${frac > 0 ? 1 : 0}" stroke-dasharray="${(C * clamp(frac, 0, 1)).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 55 55)"/></svg>`;
}
VIEWS.heart = function () {
  heartState(); evLoadFont(HEART_TH);
  const rk = heartRank(), H = S.heart, wr = heartWeekReps(), goal = DATA.heart.repGoal, k = today(), todayReps = H.reps[k] || {};
  const frac = rk.next ? (rk.charm - rk.from) / (rk.next - rk.from) : 1, added = heartHabitsAdded();
  return `<div class="view heartpage" style="${evVars(HEART_TH)}">
    <header class="ev-nav"><button class="btn sm ghost" data-act="go" data-tab="today">← Today</button></header>
    <section class="hp-hero"><div class="evp-art">${heartArt()}</div>
      <div class="hp-hero-in"><div class="hp-ringwrap">${heartRing(frac, 'Charm progress')}<span class="hp-ring-n">${rk.charm}<small>charm</small></span></div>
      <div><p class="evp-pre">Heart path</p><h1 class="hp-rank">${esc(rk.name)}</h1><p class="hp-sub">${rk.next ? `${rk.next - rk.charm} charm to ${esc(rk.nextName)}` : 'Top rank. You are the main character.'}</p></div></div>
      <p class="hp-lead">Habits that make meeting someone more likely: look after yourself, be where people are, get good at conversation, and be brave. Every rep counts, whatever happens next.</p></section>
    <section class="ev-sec"><h3 class="ev-h">Social reps <small>${wr} of ${goal} this week</small></h3>${bar(wr / goal, 'hp-bar', 'Social reps this week')}
      <div class="rep-grid">${DATA.heart.reps.map(x => `<div class="rep"><button class="rep-btn" data-act="heart-rep" data-id="${x.id}"><span class="rep-ic">${x.icon}</span><span class="rep-name">${esc(x.name)}</span>${todayReps[x.id] ? `<b class="rep-n">×${todayReps[x.id]}</b>` : ''}</button>${todayReps[x.id] ? `<button class="rep-undo" data-act="heart-rep-undo" data-id="${x.id}" aria-label="Undo one: ${esc(x.name)}">−</button>` : ''}</div>`).join('')}</div></section>
    ${DATA.heart.chapters.map(ch => { const ms = heartMissions().filter(m => m.ch === ch.id), dn = ms.filter(m => H.done[m.id]).length; return `<section class="ev-sec hp-ch"><div class="hpc-h"><span class="hpc-ic">${ch.icon}</span><div><h3 class="ev-h">${esc(ch.name)} <small>${dn} of ${ms.length}</small></h3><p class="ev-sub">${esc(ch.blurb)}</p></div></div>
      <div class="evm-list">${ms.map(m => `<div class="evm r-r ${H.done[m.id] ? 'done' : ''}"><button class="evm-check" data-act="heart-toggle" data-id="${m.id}" aria-label="${H.done[m.id] ? 'Undo' : 'Complete'}: ${esc(m.t)}">${H.done[m.id] ? ICON.check : ''}</button><div class="evm-main static"><b>${esc(m.t)}</b><span class="evm-d">${esc(m.d)}</span>${m.why ? `<span class="hp-why">🔬 ${esc(m.why)}</span>` : ''}</div></div>`).join('')}</div></section>`; }).join('')}
    ${heartPeopleSec()}
    ${dateIdeasSec()}
    <section class="ev-sec hp-habits"><h3 class="ev-h">Heart habits</h3><p class="ev-sub">Four small routines: talk to someone new, go where people gather, look after your look, make plans.</p>
      ${added >= 4 ? '<p class="muted">✅ All four are in your routine.</p>' : `<button class="btn gold" data-act="heart-habits">Add them to my routine</button>`}</section>
  </div>`;
};
function heartArt() {
  const r = seeded(hashStr('heart-path'));
  let s = '';
  for (let i = 0; i < 14; i++) s += `<path d="${EV_HEART}" transform="translate(${(r() * 390) | 0} ${(r() * 220) | 0}) scale(${(0.6 + r() * 1.8).toFixed(2)})" class="${i % 2 ? 'fa' : 'fb'}${i % 3 === 0 ? ' tw' : ''}" style="animation-delay:${(r() * 2).toFixed(1)}s" opacity="${(0.25 + r() * 0.45).toFixed(2)}"/>`;
  return `<svg class="evart" viewBox="0 0 400 240" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${s}</svg>`;
}
ACT['heart-rep'] = (el, e) => { const o = originOf(el, e); heartRep(el.dataset.id, 1, o); FX.burst(o.x, o.y, '#FF5C8A', 12); };
ACT['heart-rep-undo'] = (el) => { heartRep(el.dataset.id, -1); SFX.undo(); };
ACT['heart-toggle'] = (el, e) => { const o = originOf(el, e), out = heartToggle(el.dataset.id, o); if (out && !out.undone) FX.burst(o.x, o.y, '#FF5C8A', 22); else SFX.undo(); };
ACT['heart-habits'] = () => { const n = heartAddHabits(); toast({ text: n ? `Added ${n} Heart habit${n > 1 ? 's' : ''} to your routine.` : 'They are already in your routine.', icon: '💗', kind: 'good' }); };

/* ================= Hydration: fonts, scratch cards, themed backdrop ================= */
function hydrateEvents(root) {
  root.querySelectorAll('[data-evfont]').forEach(el => evLoadFont(evTheme(el.dataset.evfont)));
  root.querySelectorAll('[data-scratch]').forEach(el => requestAnimationFrame(() => initScratch(el)));
  if (root.id === 'main') evBackdrop();
}
function evBackdrop() {
  const b = document.body, keys = ['--ea', '--eb', '--ec', '--ebg', '--ebg2', '--eink'];
  let th = null;
  if (UI.tab === 'event' && S.events && S.events.cur) th = evTheme(S.events.cur.theme);
  else if (UI.tab === 'heart') th = HEART_TH;
  if (th) { const p = th.pal; [p.a, p.b, p.c, p.bg, p.bg2, p.ink].forEach((v, i) => b.style.setProperty(keys[i], v)); b.dataset.evbg = th.id; }
  else if (b.dataset.evbg) { keys.forEach(k => b.style.removeProperty(k)); delete b.dataset.evbg; }
}

// Enter or Space opens poster links that are not real buttons
document.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('[role="link"][data-act]')) { e.preventDefault(); e.target.click(); } });
