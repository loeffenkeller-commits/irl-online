// Checks public/js/qr.js and exports module grids for an independent decoder (OpenCV, qr_decode.py).
// Usage: node qr.test.js <path-to-qr.js> <out.json>
const fs = require('fs'), vm = require('vm');
const [qrPath, outPath] = process.argv.slice(2);
const ctx = { TextEncoder }; ctx.globalThis = ctx; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(qrPath, 'utf8'), ctx);
const QR = ctx.QR;
// Byte-mode capacities from the QR spec tables (version: [L, M, Q, H])
const KNOWN = { 1: [17, 14, 11, 7], 2: [32, 26, 20, 14], 5: [106, 84, 60, 44], 7: [154, 122, 86, 64], 10: [271, 213, 151, 119], 20: [858, 666, 482, 382], 26: [1367, 1059, 751, 593], 27: [1465, 1125, 805, 625], 40: [2953, 2331, 1663, 1273] };
const ECLS = ['L', 'M', 'Q', 'H'];
let rnd = 12345; const rand = () => (rnd = (rnd * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
const alpha = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_/#:.=?&';
const str = len => { let s = ''; for (let i = 0; i < len; i++) s += alpha[Math.floor(rand() * alpha.length)]; return s; };
const problems = [], samples = [];
const add = (label, text, opt, expect) => {
  const q = QR.encode(text, opt);
  if (expect && (q.version !== expect.version || q.ecl !== expect.ecl)) problems.push(`${label}: got v${q.version}-${q.ecl}, expected v${expect.version}-${expect.ecl}`);
  if (q.size !== q.version * 4 + 17 || q.modules.length !== q.size) problems.push(`${label}: bad grid size`);
  samples.push({ label, text, version: q.version, ecl: q.ecl, mask: q.mask, modules: q.modules.map(r => r.map(b => (b ? 1 : 0)).join('')) });
  return q;
};
// 1) Capacity edges for every version and level: the max length fits version v exactly
for (const e of ECLS) {
  const limit = KNOWN[40][ECLS.indexOf(e)];
  let cap = 0;
  for (let v = 1; v <= 40; v++) {
    while (cap + 1 <= limit && QR.encode(str(cap + 1), { ecl: e, boost: false, mask: 0 }).version <= v) cap++;
    if (KNOWN[v] && KNOWN[v][ECLS.indexOf(e)] !== cap) problems.push(`capacity v${v}-${e}: ${cap}, spec says ${KNOWN[v][ECLS.indexOf(e)]}`);
    add(`v${v}-${e}-full`, str(cap), { ecl: e, boost: false }, { version: v, ecl: e });
  }
}
// 2) Every mask pattern, on small and large versions
[[1, 10], [6, 100], [7, 150], [14, 400], [32, 1200]].forEach(([v, len]) => { for (let m = 0; m < 8; m++) add(`v${v}-mask${m}`, str(len), { ecl: 'L', boost: false, mask: m }); });
// 3) The real thing: a sign-in link, and UTF-8 text
const link = 'https://irl-online.loeffenkeller-commits.workers.dev/#join=aB3_xY9-kLmN0pQrStUvWx12';
const q = add('signin-link', link, { ecl: 'M' });
add('utf8', 'Level up ⚔️ café ✓', { ecl: 'M' });
// 4) SVG output
const svg = QR.svg(link, { dark: '#0F0D24', light: '#FFFFFF', label: 'Sign-in QR code' });
if (!svg.startsWith(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${q.size + 8} ${q.size + 8}"`) || !svg.endsWith('</svg>')) problems.push('svg: unexpected markup');
fs.writeFileSync(outPath, JSON.stringify(samples));
console.log(`sign-in link: version ${q.version}, level ${q.ecl}, ${q.size}x${q.size} modules, mask ${q.mask}, svg ${svg.length} bytes`);
console.log(`${samples.length} codes generated, ${problems.length} problems`);
problems.forEach(p => console.log('PROBLEM', p));
process.exit(problems.length ? 1 : 0);
