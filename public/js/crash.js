/* IRL Online: crash reports.
   Loaded before every other script, so it catches errors anywhere in the app.
   Each error is kept on this device (Settings > About > Recent errors, last 20) and sent once to the
   Worker, which writes it to the logs in the Cloudflare dashboard (Workers > irl-online > Logs).
   Nothing personal is sent: the error text, where it happened, the app version, the screen and the browser. */
(function () {
  const KEY = 'irl-crashes', KEEP = 20, MAX_SEND = 5;
  const seen = new Set();
  let sent = 0;

  function list() {
    try { const l = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(l) ? l : []; } catch (e) { return []; }
  }
  function version() { try { return typeof APP_VERSION !== 'undefined' ? APP_VERSION : ''; } catch (e) { return ''; } }

  function report(kind, msg, stack, where) {
    msg = String(msg || 'Unknown error').slice(0, 300);
    // Browser extensions and cross-origin scripts only say "Script error." with no detail; nothing to fix there.
    if (msg === 'Script error.' && !where) return;
    const sig = kind + '|' + msg + '|' + (where || '');
    if (seen.has(sig)) return;
    seen.add(sig);
    const r = {
      t: Date.now(), kind, msg,
      where: String(where || '').slice(0, 120),
      stack: String(stack || '').slice(0, 1500),
      v: version(),
      view: (document.body && document.body.dataset.view) || location.hash.slice(0, 40),
      ua: navigator.userAgent.slice(0, 160)
    };
    try {
      const l = list();
      const same = l.find(x => x.msg === r.msg && x.where === r.where);
      if (same) { same.n = (same.n || 1) + 1; same.t = r.t; same.v = r.v; }
      else l.unshift(r);
      l.sort((a, b) => b.t - a.t);
      localStorage.setItem(KEY, JSON.stringify(l.slice(0, KEEP)));
    } catch (e) { /* storage full or blocked: still try to send */ }
    if (sent >= MAX_SEND || location.protocol === 'file:' || navigator.onLine === false) return;
    sent++;
    try {
      fetch('/api/log', { method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(r) }).catch(() => {});
    } catch (e) { /* ignore */ }
  }

  addEventListener('error', e => {
    const t = e.target;
    if (t && t !== window) {
      // A file failed to load. Only scripts matter; images and fonts fail offline all the time.
      if (t.tagName === 'SCRIPT') report('load', 'Could not load ' + String(t.src || '').split('/').slice(-2).join('/'));
      return;
    }
    const file = String(e.filename || '').split('/').pop();
    report('error', e.message, e.error && e.error.stack, file ? file + ':' + e.lineno + ':' + e.colno : '');
  }, true);

  addEventListener('unhandledrejection', e => {
    const r = e.reason;
    if (r && r.name === 'AbortError') return; // a cancelled request, not a bug
    report('promise', (r && r.message) || r, r && r.stack);
  });

  window.crashLog = {
    list,
    report,
    clear() { try { localStorage.removeItem(KEY); } catch (e) { /* ignore */ } }
  };
})();
