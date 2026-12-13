// GET  /api/stats  header x-key: <password>  → totals + last 30 days
// POST /api/stats  {setup:'<new password>'}   → sets the password once (only while none is set)
// The password is kept as a salted scrypt hash in Redis (ag:dash:pw). DASHBOARD_KEY in Vercel env, if set, also works.
const crypto = require('crypto');
const { pipe, day, ready } = require('./_db');
const hash = (pw, salt) => crypto.scryptSync(String(pw), salt, 32).toString('hex');
const same = (a, b) => a.length === b.length && crypto.timingSafeEqual(Buffer.from(a), Buffer.from(b));
module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store'); res.setHeader('X-Robots-Tag', 'noindex');
  if (!ready()) { res.status(503).json({ error: 'Storage is not connected: Vercel → Storage → Upstash for Redis' }); return; }
  try {
    const [stored] = await pipe([['GET', 'ag:dash:pw']]);
    const ENV = process.env.DASHBOARD_KEY || '';
    if (req.method === 'POST') {
      let b = req.body; if (typeof b === 'string') { try { b = JSON.parse(b); } catch { b = {}; } }
      const pw = String((b && b.setup) || '');
      if (stored || ENV) { res.status(409).json({ error: 'Password is already set' }); return; }
      if (pw.length < 8) { res.status(400).json({ error: 'Use at least 8 characters' }); return; }
      const salt = crypto.randomBytes(16).toString('hex');
      const [ok] = await pipe([['SET', 'ag:dash:pw', salt + ':' + hash(pw, salt), 'NX']]);
      if (ok !== 'OK') { res.status(409).json({ error: 'Password is already set' }); return; }
      res.status(200).json({ ok: true }); return;
    }
    if (!stored && !ENV) { res.status(428).json({ setup: true }); return; }
    const key = String(req.headers['x-key'] || '');
    let good = ENV ? same(key, ENV) : false;
    if (!good && stored) { const [salt, h] = stored.split(':'); good = same(hash(key, salt), h); }
    if (!good) { await new Promise(r => setTimeout(r, 400)); res.status(401).json({ error: 'wrong key' }); return; }
    const days = [...Array(30)].map((_, i) => day(Date.now() - i * 864e5)).reverse();
    const cmds = [['PFCOUNT', 'ag:uv:all'], ['GET', 'ag:view:all'], ['GET', 'ag:follow:all'], ['PFCOUNT', 'ag:fu:all'], ['GET', 'ag:show:all'], ['GET', 'ag:close:all']];
    for (const d of days) cmds.push(['PFCOUNT', `ag:uv:${d}`], ['GET', `ag:view:${d}`], ['GET', `ag:follow:${d}`], ['PFCOUNT', `ag:fu:${d}`]);
    const r = (await pipe(cmds)).map(x => +x || 0);
    res.status(200).json({
      total: { visitors: r[0], views: r[1], follows: r[2], followers: r[3], shown: r[4], closed: r[5] },
      days: days.map((d, i) => ({ d, visitors: r[6 + i * 4], views: r[7 + i * 4], follows: r[8 + i * 4], followers: r[9 + i * 4] })),
    });
  } catch (e) { res.status(500).json({ error: 'storage error' }); }
};
