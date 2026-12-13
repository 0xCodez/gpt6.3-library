// Anonymous counter: one random visitor id in localStorage, a page view per load, and the Follow card's show/click/close.
// No cookies, no personal data. Off on localhost and in the owner's browser (the dashboard sets ag.owner).
(() => { try {
  const LS = localStorage, h = location.hostname;
  if (/^(localhost|127\.0\.0\.1|\[::1\])$/.test(h) || !/^https?:$/.test(location.protocol) || LS.getItem('ag.owner') === '1') return;
  let v = LS.getItem('ag.v'); if (!v) { v = Math.random().toString(36).slice(2) + Date.now().toString(36); LS.setItem('ag.v', v); }
  const send = (k) => { try { const b = JSON.stringify({ k, v }); if (!(navigator.sendBeacon && navigator.sendBeacon('/api/track', new Blob([b], { type: 'application/json' })))) fetch('/api/track', { method: 'POST', body: b, headers: { 'Content-Type': 'application/json' }, keepalive: true }); } catch {} };
  send('view');
  addEventListener('site:track', (e) => { const d = e.detail || {}; if (d.k === 'follow') send({ click: 'follow', show: 'show', close: 'close' }[d.l] || ''); });
} catch {} })();
