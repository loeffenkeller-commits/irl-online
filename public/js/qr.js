/* IRL Online: tiny QR code encoder (byte mode, versions 1-40, error correction L/M/Q/H).
   Implements ISO/IEC 18004 the same way Project Nayuki's MIT-licensed QR generator does.
   QR.svg(text, opts) returns crisp SVG markup. QR.encode(text, opts) returns the module grid.
   Loaded on demand by the sign-in QR sheet, so it costs nothing at startup. */
(function (root) {
  'use strict';
  // o = row in the tables below, f = the 2 format bits for the level
  const LEVELS = { L: { o: 0, f: 1 }, M: { o: 1, f: 0 }, Q: { o: 2, f: 3 }, H: { o: 3, f: 2 } };
  const ECC_PER_BLOCK = [
    [-1, 7, 10, 15, 20, 26, 18, 20, 24, 30, 18, 20, 24, 26, 30, 22, 24, 28, 30, 28, 28, 28, 28, 30, 30, 26, 28, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30],
    [-1, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26, 30, 22, 22, 24, 24, 28, 28, 26, 26, 26, 26, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28],
    [-1, 13, 22, 18, 26, 18, 24, 18, 22, 20, 24, 28, 26, 24, 20, 30, 24, 28, 28, 26, 30, 28, 30, 30, 30, 30, 28, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30],
    [-1, 17, 28, 22, 16, 22, 28, 26, 26, 24, 28, 24, 28, 22, 24, 24, 30, 28, 28, 26, 28, 30, 24, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30]
  ];
  const BLOCKS = [
    [-1, 1, 1, 1, 1, 1, 2, 2, 2, 2, 4, 4, 4, 4, 4, 6, 6, 6, 6, 7, 8, 8, 9, 9, 10, 12, 12, 12, 13, 14, 15, 16, 17, 18, 19, 19, 20, 21, 22, 24, 25],
    [-1, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5, 5, 8, 9, 9, 10, 10, 11, 13, 14, 16, 17, 17, 18, 20, 21, 23, 25, 26, 28, 29, 31, 33, 35, 37, 38, 40, 43, 45, 47, 49],
    [-1, 1, 1, 2, 2, 4, 4, 6, 6, 8, 8, 8, 10, 12, 16, 12, 17, 16, 18, 21, 20, 23, 23, 25, 27, 29, 34, 34, 35, 38, 40, 43, 45, 48, 51, 53, 56, 59, 62, 65, 68],
    [-1, 1, 1, 2, 4, 4, 4, 5, 6, 8, 8, 11, 11, 16, 16, 18, 16, 19, 21, 25, 25, 25, 34, 30, 32, 35, 37, 40, 42, 45, 48, 51, 54, 57, 60, 63, 66, 70, 74, 77, 81]
  ];
  const MASKS = [
    (x, y) => (x + y) % 2 === 0,
    (x, y) => y % 2 === 0,
    (x, y) => x % 3 === 0,
    (x, y) => (x + y) % 3 === 0,
    (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0,
    (x, y) => x * y % 2 + x * y % 3 === 0,
    (x, y) => (x * y % 2 + x * y % 3) % 2 === 0,
    (x, y) => ((x + y) % 2 + x * y % 3) % 2 === 0
  ];

  function rawModules(ver) {
    let r = (16 * ver + 128) * ver + 64;
    if (ver >= 2) { const na = Math.floor(ver / 7) + 2; r -= (25 * na - 10) * na - 55; if (ver >= 7) r -= 36; }
    return r;
  }
  function dataCodewords(ver, lv) { return Math.floor(rawModules(ver) / 8) - ECC_PER_BLOCK[lv.o][ver] * BLOCKS[lv.o][ver]; }
  function alignPositions(ver, size) {
    if (ver === 1) return [];
    const na = Math.floor(ver / 7) + 2, step = Math.floor((ver * 8 + na * 3 + 5) / (na * 4 - 4)) * 2, r = [6];
    for (let pos = size - 7; r.length < na; pos -= step) r.splice(1, 0, pos);
    return r;
  }
  // Reed-Solomon over GF(2^8) with the QR polynomial 0x11D
  function gfMul(x, y) { let z = 0; for (let i = 7; i >= 0; i--) { z = (z << 1) ^ ((z >>> 7) * 0x11D); z ^= ((y >>> i) & 1) * x; } return z; }
  function rsDivisor(deg) {
    const r = new Array(deg).fill(0); r[deg - 1] = 1; let rt = 1;
    for (let i = 0; i < deg; i++) {
      for (let j = 0; j < deg; j++) { r[j] = gfMul(r[j], rt); if (j + 1 < deg) r[j] ^= r[j + 1]; }
      rt = gfMul(rt, 2);
    }
    return r;
  }
  function rsRemainder(data, div) {
    const r = div.map(() => 0);
    for (const b of data) { const f = b ^ r.shift(); r.push(0); for (let i = 0; i < div.length; i++) r[i] ^= gfMul(div[i], f); }
    return r;
  }
  function penalty(m, n) {
    let p = 0, dark = 0;
    const A = [1, 0, 1, 1, 1, 0, 1, 0, 0, 0, 0], B = [0, 0, 0, 0, 1, 0, 1, 1, 1, 0, 1];
    for (let pass = 0; pass < 2; pass++) {
      for (let a = 0; a < n; a++) {
        const at = pass === 0 ? (i => m[a][i]) : (i => m[i][a]);
        let run = 1;
        for (let i = 1; i <= n; i++) {
          if (i < n && at(i) === at(i - 1)) run++;
          else { if (run >= 5) p += run - 2; run = 1; }
        }
        for (let i = 0; i + 11 <= n; i++) {
          let ma = true, mb = true;
          for (let k = 0; k < 11 && (ma || mb); k++) { const v = at(i + k) ? 1 : 0; if (v !== A[k]) ma = false; if (v !== B[k]) mb = false; }
          if (ma) p += 40; if (mb) p += 40;
        }
      }
    }
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      if (m[y][x]) dark++;
      if (x < n - 1 && y < n - 1) { const c = m[y][x]; if (c === m[y][x + 1] && c === m[y + 1][x] && c === m[y + 1][x + 1]) p += 3; }
    }
    const total = n * n;
    return p + (Math.ceil(Math.abs(dark * 20 - total * 10) / total) - 1) * 10;
  }

  function encode(text, opt) {
    opt = opt || {};
    let lv = LEVELS[opt.ecl] || LEVELS.M;
    const bytes = Array.from(new TextEncoder().encode(String(text)));
    let ver = 1, used = 0;
    for (; ; ver++) {
      if (ver > 40) throw new Error('Too much data for one QR code');
      used = 4 + (ver < 10 ? 8 : 16) + bytes.length * 8;
      if (used <= dataCodewords(ver, lv) * 8) break;
    }
    // Free upgrade: use stronger error correction when it fits in the same size
    if (opt.boost !== false) for (const k of ['M', 'Q', 'H']) { const c = LEVELS[k]; if (c.o > lv.o && used <= dataCodewords(ver, c) * 8) lv = c; }

    // Data bits: byte mode indicator, length, bytes, terminator, padding
    const bits = [];
    const put = (v, n) => { for (let i = n - 1; i >= 0; i--) bits.push((v >>> i) & 1); };
    put(4, 4); put(bytes.length, ver < 10 ? 8 : 16); bytes.forEach(b => put(b, 8));
    const cap = dataCodewords(ver, lv) * 8;
    put(0, Math.min(4, cap - bits.length));
    put(0, (8 - bits.length % 8) % 8);
    for (let pad = 0xEC; bits.length < cap; pad ^= 0xEC ^ 0x11) put(pad, 8);
    const data = new Array(cap / 8).fill(0);
    bits.forEach((b, i) => { data[i >>> 3] |= b << (7 - (i & 7)); });

    // Split into blocks, add error correction, interleave
    const nb = BLOCKS[lv.o][ver], eccLen = ECC_PER_BLOCK[lv.o][ver], raw = Math.floor(rawModules(ver) / 8);
    const nShort = nb - raw % nb, shortLen = Math.floor(raw / nb), div = rsDivisor(eccLen), blocks = [];
    for (let i = 0, k = 0; i < nb; i++) {
      const dat = data.slice(k, k + shortLen - eccLen + (i < nShort ? 0 : 1)); k += dat.length;
      const ecc = rsRemainder(dat, div);
      if (i < nShort) dat.push(0);
      blocks.push(dat.concat(ecc));
    }
    const words = [];
    for (let i = 0; i < blocks[0].length; i++) blocks.forEach((bl, j) => { if (i !== shortLen - eccLen || j >= nShort) words.push(bl[i]); });

    // Function patterns
    const size = ver * 4 + 17, mod = [], fn = [];
    for (let y = 0; y < size; y++) { mod.push(new Array(size).fill(false)); fn.push(new Array(size).fill(false)); }
    const setF = (x, y, d) => { mod[y][x] = d; fn[y][x] = true; };
    for (let i = 0; i < size; i++) { setF(6, i, i % 2 === 0); setF(i, 6, i % 2 === 0); }
    const finder = (cx, cy) => {
      for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) {
        const d = Math.max(Math.abs(dx), Math.abs(dy)), x = cx + dx, y = cy + dy;
        if (x >= 0 && x < size && y >= 0 && y < size) setF(x, y, d !== 2 && d !== 4);
      }
    };
    finder(3, 3); finder(size - 4, 3); finder(3, size - 4);
    const al = alignPositions(ver, size), na = al.length;
    for (let i = 0; i < na; i++) for (let j = 0; j < na; j++) {
      if ((i === 0 && j === 0) || (i === 0 && j === na - 1) || (i === na - 1 && j === 0)) continue;
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) setF(al[i] + dx, al[j] + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
    }
    const drawFormat = mask => {
      const d = (lv.f << 3) | mask; let rem = d;
      for (let i = 0; i < 10; i++) rem = (rem << 1) ^ ((rem >>> 9) * 0x537);
      const b = ((d << 10) | rem) ^ 0x5412, bit = i => ((b >>> i) & 1) !== 0;
      for (let i = 0; i <= 5; i++) setF(8, i, bit(i));
      setF(8, 7, bit(6)); setF(8, 8, bit(7)); setF(7, 8, bit(8));
      for (let i = 9; i < 15; i++) setF(14 - i, 8, bit(i));
      for (let i = 0; i < 8; i++) setF(size - 1 - i, 8, bit(i));
      for (let i = 8; i < 15; i++) setF(8, size - 15 + i, bit(i));
      setF(8, size - 8, true);
    };
    drawFormat(0);
    if (ver >= 7) {
      let rem = ver; for (let i = 0; i < 12; i++) rem = (rem << 1) ^ ((rem >>> 11) * 0x1F25);
      const b = (ver << 12) | rem;
      for (let i = 0; i < 18; i++) { const d = ((b >>> i) & 1) !== 0, a = size - 11 + i % 3, c = Math.floor(i / 3); setF(a, c, d); setF(c, a, d); }
    }

    // Data modules in the zigzag order
    let bi = 0;
    for (let right = size - 1; right >= 1; right -= 2) {
      if (right === 6) right = 5;
      for (let v = 0; v < size; v++) for (let j = 0; j < 2; j++) {
        const x = right - j, up = ((right + 1) & 2) === 0, y = up ? size - 1 - v : v;
        if (!fn[y][x] && bi < words.length * 8) { mod[y][x] = ((words[bi >>> 3] >>> (7 - (bi & 7))) & 1) !== 0; bi++; }
      }
    }

    // Pick the mask with the lowest penalty (or the one asked for)
    const applyMask = m => { const f = MASKS[m]; for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (!fn[y][x] && f(x, y)) mod[y][x] = !mod[y][x]; };
    let mask = opt.mask >= 0 && opt.mask <= 7 ? opt.mask : -1;
    if (mask < 0) {
      let best = Infinity;
      for (let m = 0; m < 8; m++) { applyMask(m); drawFormat(m); const pen = penalty(mod, size); if (pen < best) { best = pen; mask = m; } applyMask(m); }
    }
    applyMask(mask); drawFormat(mask);
    return { version: ver, ecl: Object.keys(LEVELS).find(k => LEVELS[k] === lv), mask, size, modules: mod };
  }

  function svg(text, opt) {
    opt = opt || {};
    const q = encode(text, opt), b = opt.border == null ? 4 : opt.border, n = q.size + b * 2;
    let d = '';
    for (let y = 0; y < q.size; y++) {
      for (let x = 0; x < q.size;) {
        if (!q.modules[y][x]) { x++; continue; }
        let e = x; while (e < q.size && q.modules[y][e]) e++;
        d += 'M' + (x + b) + ' ' + (y + b) + 'h' + (e - x) + 'v1h-' + (e - x) + 'z';
        x = e;
      }
    }
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + n + ' ' + n + '" shape-rendering="crispEdges" role="img" aria-label="' + (opt.label || 'QR code') + '">' +
      '<rect width="' + n + '" height="' + n + '" fill="' + (opt.light || '#fff') + '"/><path d="' + d + '" fill="' + (opt.dark || '#000') + '"/></svg>';
  }

  root.QR = { encode, svg };
})(typeof window !== 'undefined' ? window : globalThis);
