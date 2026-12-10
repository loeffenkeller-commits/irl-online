/* IRL Online: Web Push from the Worker, with no libraries.
   - VAPID (RFC 8292): the Worker signs a short-lived token so push services know who is sending
   - Message encryption (RFC 8291, "aes128gcm"): only the phone that subscribed can read the message
   Everything uses WebCrypto, which Cloudflare Workers and Node both have.
   tests/push.test.mjs checks this file against the worked example in RFC 8291, Appendix A. */

const te = new TextEncoder();
const subtle = () => globalThis.crypto.subtle;

export const b64u = {
  enc(bytes) {
    const b = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
    let s = ''; for (let i = 0; i < b.length; i++) s += String.fromCharCode(b[i]);
    return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  },
  dec(str) {
    const s = String(str).replace(/-/g, '+').replace(/_/g, '/');
    const bin = atob(s + '==='.slice((s.length + 3) % 4));
    const out = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }
};
export function concat(...parts) {
  let n = 0; for (const p of parts) n += p.length;
  const out = new Uint8Array(n); let o = 0;
  for (const p of parts) { out.set(p, o); o += p.length; }
  return out;
}
async function hkdf(salt, ikm, info, length) {
  const key = await subtle().importKey('raw', ikm, 'HKDF', false, ['deriveBits']);
  return new Uint8Array(await subtle().deriveBits({ name: 'HKDF', hash: 'SHA-256', salt, info }, key, length * 8));
}

/* Derive the content key and nonce (RFC 8291 section 3.4). Exported so the test can check each value. */
export async function deriveKeys(ecdhSecret, authSecret, uaPublic, asPublic, salt) {
  const keyInfo = concat(te.encode('WebPush: info\0'), uaPublic, asPublic);
  const ikm = await hkdf(authSecret, ecdhSecret, keyInfo, 32);
  const cek = await hkdf(salt, ikm, te.encode('Content-Encoding: aes128gcm\0'), 16);
  const nonce = await hkdf(salt, ikm, te.encode('Content-Encoding: nonce\0'), 12);
  return { keyInfo, ikm, cek, nonce };
}

/* Encrypt a message for one subscription. opt.asKeys and opt.salt are only set by the test. */
export async function encrypt(plaintext, p256dh, auth, opt = {}) {
  const uaPublic = typeof p256dh === 'string' ? b64u.dec(p256dh) : p256dh;
  const authSecret = typeof auth === 'string' ? b64u.dec(auth) : auth;
  if (uaPublic.length !== 65 || authSecret.length !== 16) throw new Error('Bad subscription keys');
  const asKeys = opt.asKeys || await subtle().generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']);
  const asPublic = new Uint8Array(await subtle().exportKey('raw', asKeys.publicKey));
  const uaKey = await subtle().importKey('raw', uaPublic, { name: 'ECDH', namedCurve: 'P-256' }, false, []);
  const ecdh = new Uint8Array(await subtle().deriveBits({ name: 'ECDH', public: uaKey }, asKeys.privateKey, 256));
  const salt = opt.salt || globalThis.crypto.getRandomValues(new Uint8Array(16));
  const { cek, nonce } = await deriveKeys(ecdh, authSecret, uaPublic, asPublic, salt);
  const data = typeof plaintext === 'string' ? te.encode(plaintext) : plaintext;
  if (data.length > 3800) throw new Error('Push message too long');
  const key = await subtle().importKey('raw', cek, 'AES-GCM', false, ['encrypt']);
  const ct = new Uint8Array(await subtle().encrypt({ name: 'AES-GCM', iv: nonce }, key, concat(data, new Uint8Array([2]))));
  const rs = new Uint8Array(4); new DataView(rs.buffer).setUint32(0, 4096);
  return concat(salt, rs, new Uint8Array([asPublic.length]), asPublic, ct);
}

/* A new VAPID key pair. The private half stays in the Worker's storage. */
export async function makeVapidKeys() {
  const k = await subtle().generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']);
  const jwk = await subtle().exportKey('jwk', k.privateKey);
  const pub = new Uint8Array(await subtle().exportKey('raw', k.publicKey));
  return { publicKey: b64u.enc(pub), privateJwk: { kty: jwk.kty, crv: jwk.crv, x: jwk.x, y: jwk.y, d: jwk.d } };
}
export async function vapidAuth(endpoint, vapid, subject, now) {
  const aud = new URL(endpoint).origin;
  const exp = Math.floor((now || Date.now()) / 1000) + 12 * 3600;
  const head = b64u.enc(te.encode(JSON.stringify({ typ: 'JWT', alg: 'ES256' })));
  const body = b64u.enc(te.encode(JSON.stringify({ aud, exp, sub: subject })));
  const key = await subtle().importKey('jwk', vapid.privateJwk, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
  const sig = new Uint8Array(await subtle().sign({ name: 'ECDSA', hash: 'SHA-256' }, key, te.encode(head + '.' + body)));
  return 'vapid t=' + head + '.' + body + '.' + b64u.enc(sig) + ', k=' + vapid.publicKey;
}

/* Send one message. Returns { ok, status, gone } where gone means the subscription no longer exists. */
export async function sendPush(sub, message, vapid, subject, opt = {}) {
  const body = await encrypt(JSON.stringify(message), sub.keys.p256dh, sub.keys.auth);
  const headers = {
    Authorization: await vapidAuth(sub.endpoint, vapid, subject),
    'Content-Encoding': 'aes128gcm', 'Content-Type': 'application/octet-stream',
    TTL: String(opt.ttl || 6 * 3600), Urgency: opt.urgency || 'normal'
  };
  if (opt.topic) headers.Topic = String(opt.topic).replace(/[^A-Za-z0-9_-]/g, '').slice(0, 32);
  const r = await fetch(sub.endpoint, { method: 'POST', headers, body });
  let detail = '';
  if (!r.ok) { try { detail = (await r.text()).slice(0, 200); } catch (e) { /* none */ } }
  return { ok: r.ok, status: r.status, gone: r.status === 404 || r.status === 410, detail };
}
