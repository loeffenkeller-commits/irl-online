// Web Push crypto: checked against the worked example in RFC 8291 Appendix A, plus a round trip
// decrypted the way a phone would, and a VAPID token verified with its public key.
import { b64u, concat, deriveKeys, encrypt, makeVapidKeys, vapidAuth } from '../src/webpush.js';
const subtle = globalThis.crypto.subtle;
let fails = 0;
const ok = (c, m) => { if (c) console.log('ok  ', m); else { fails++; console.log('FAIL:', m); } };

const V = { // RFC 8291, Appendix A
  plaintext: 'V2hlbiBJIGdyb3cgdXAsIEkgd2FudCB0byBiZSBhIHdhdGVybWVsb24',
  as_public: 'BP4z9KsN6nGRTbVYI_c7VJSPQTBtkgcy27mlmlMoZIIgDll6e3vCYLocInmYWAmS6TlzAC8wEqKK6PBru3jl7A8',
  as_private: 'yfWPiYE-n46HLnH0KqZOF1fJJU3MYrct3AELtAQ-oRw',
  ua_public: 'BCVxsr7N_eNgVRqvHtD0zTZsEc6-VV-JvLexhqUzORcxaOzi6-AYWXvTBHm4bjyPjs7Vd8pZGH6SRpkNtoIAiw4',
  ua_private: 'q1dXpw3UpT5VOmu_cf_v6ih07Aems3njxI-JWgLcM94',
  salt: 'DGv6ra1nlYgDCS1FRnbzlw',
  auth: 'BTBZMqHH6r4Tts7J_aSIgg',
  ecdh: 'kyrL1jIIOHEzg3sM2ZWRHDRB62YACZhhSlknJ672kSs',
  key_info: 'V2ViUHVzaDogaW5mbwAEJXGyvs3942BVGq8e0PTNNmwRzr5VX4m8t7GGpTM5FzFo7OLr4BhZe9MEebhuPI-OztV3ylkYfpJGmQ22ggCLDgT-M_SrDepxkU21WCP3O1SUj0EwbZIHMtu5pZpTKGSCIA5Zent7wmC6HCJ5mFgJkuk5cwAvMBKiiujwa7t45ewP',
  ikm: 'S4lYMb_L0FxCeq0WhDx813KgSYqU26kOyzWUdsXYyrg',
  cek: 'oIhVW04MRdy2XN9CiKLxTg',
  nonce: '4h_95klXJ5E_qnoN',
  header: 'DGv6ra1nlYgDCS1FRnbzlwAAEABBBP4z9KsN6nGRTbVYI_c7VJSPQTBtkgcy27mlmlMoZIIgDll6e3vCYLocInmYWAmS6TlzAC8wEqKK6PBru3jl7A8',
  ciphertext: '8pfeW0KbunFT06SuDKoJH9Ql87S1QUrdirN6GcG7sFz1y1sqLgVi1VhjVkHsUoEsbI_0LpXMuGvnzQ'
};
const jwkFor = (pub, priv) => { const p = b64u.dec(pub); return { kty: 'EC', crv: 'P-256', x: b64u.enc(p.slice(1, 33)), y: b64u.enc(p.slice(33, 65)), d: priv }; };
const ecdhKeys = async (pub, priv) => ({
  privateKey: await subtle.importKey('jwk', jwkFor(pub, priv), { name: 'ECDH', namedCurve: 'P-256' }, false, ['deriveBits']),
  publicKey: await subtle.importKey('raw', b64u.dec(pub), { name: 'ECDH', namedCurve: 'P-256' }, true, [])
});

// 1. Intermediate values
const k = await deriveKeys(b64u.dec(V.ecdh), b64u.dec(V.auth), b64u.dec(V.ua_public), b64u.dec(V.as_public), b64u.dec(V.salt));
ok(b64u.enc(k.keyInfo) === V.key_info, 'key_info matches RFC 8291');
ok(b64u.enc(k.ikm) === V.ikm, 'IKM matches RFC 8291');
ok(b64u.enc(k.cek) === V.cek, 'content encryption key matches RFC 8291');
ok(b64u.enc(k.nonce) === V.nonce, 'nonce matches RFC 8291');

// 2. The whole message, byte for byte
const as = await ecdhKeys(V.as_public, V.as_private);
const body = await encrypt(b64u.dec(V.plaintext), V.ua_public, V.auth, { asKeys: as, salt: b64u.dec(V.salt) });
ok(b64u.enc(body) === b64u.enc(concat(b64u.dec(V.header), b64u.dec(V.ciphertext))), 'encrypted message (header + ciphertext) matches RFC 8291 byte for byte');

// 3. ECDH from the phone's side gives the same shared secret
const ua = await ecdhKeys(V.ua_public, V.ua_private);
const sec = new Uint8Array(await subtle.deriveBits({ name: 'ECDH', public: as.publicKey }, ua.privateKey, 256));
ok(b64u.enc(sec) === V.ecdh, 'shared secret matches RFC 8291');

// 4. Round trip with fresh keys, decrypted like a browser would
async function decrypt(msg, uaKeys, uaPub, auth) {
  const salt = msg.slice(0, 16), idlen = msg[20], asPub = msg.slice(21, 21 + idlen), ct = msg.slice(21 + idlen);
  const asKey = await subtle.importKey('raw', asPub, { name: 'ECDH', namedCurve: 'P-256' }, false, []);
  const ecdh = new Uint8Array(await subtle.deriveBits({ name: 'ECDH', public: asKey }, uaKeys.privateKey, 256));
  const d = await deriveKeys(ecdh, auth, uaPub, asPub, salt);
  const key = await subtle.importKey('raw', d.cek, 'AES-GCM', false, ['decrypt']);
  const pt = new Uint8Array(await subtle.decrypt({ name: 'AES-GCM', iv: d.nonce }, key, ct));
  let end = pt.length - 1; while (end >= 0 && pt[end] === 0) end--;
  if (pt[end] !== 2) throw new Error('bad padding delimiter');
  return new TextDecoder().decode(pt.slice(0, end));
}
const phone = await subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']);
const phonePub = new Uint8Array(await subtle.exportKey('raw', phone.publicKey));
const phoneAuth = globalThis.crypto.getRandomValues(new Uint8Array(16));
const msg = JSON.stringify({ title: '🔥 Streak at risk', body: '12 points to go. Quick wins: Drink water, Make your bed', url: '/' });
const out = await decrypt(await encrypt(msg, b64u.enc(phonePub), b64u.enc(phoneAuth)), phone, phonePub, phoneAuth);
ok(out === msg, 'a phone can decrypt a fresh message (emoji included)');
const twice = [await encrypt(msg, b64u.enc(phonePub), b64u.enc(phoneAuth)), await encrypt(msg, b64u.enc(phonePub), b64u.enc(phoneAuth))];
ok(b64u.enc(twice[0]) !== b64u.enc(twice[1]), 'every message uses fresh keys and salt');

// 5. VAPID token
const vapid = await makeVapidKeys();
ok(b64u.dec(vapid.publicKey).length === 65 && vapid.privateJwk.d && !('key_ops' in vapid.privateJwk), 'VAPID keys are made in the right shape');
const hdr = await vapidAuth('https://web.push.apple.com/QGuQyavXutnMH...', vapid, 'https://irl-online.example.workers.dev');
const m = hdr.match(/^vapid t=([^.]+)\.([^.]+)\.([^,]+), k=(.+)$/);
ok(!!m && m[4] === vapid.publicKey, 'VAPID header has the token and public key');
const claims = JSON.parse(new TextDecoder().decode(b64u.dec(m[2])));
ok(claims.aud === 'https://web.push.apple.com' && claims.exp > Date.now() / 1000 && claims.exp - Date.now() / 1000 <= 24 * 3600 && claims.sub.startsWith('https://'), 'token claims: audience, expiry under 24 h, subject');
const pubKey = await subtle.importKey('raw', b64u.dec(vapid.publicKey), { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify']);
const valid = await subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, pubKey, b64u.dec(m[3]), new TextEncoder().encode(m[1] + '.' + m[2]));
ok(valid && b64u.dec(m[3]).length === 64, 'token signature verifies (ES256, 64-byte signature)');

console.log(fails ? fails + ' FAILURES' : 'PUSH CRYPTO OK');
process.exit(fails ? 1 : 0);
