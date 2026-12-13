// GET /api/stats  header x-key: <DASHBOARD_KEY>  → totals + last 30 days
const { pipe, day, ready } = require('./_db');
module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store'); res.setHeader('X-Robots-Tag', 'noindex');
  const KEY = process.env.DASHBOARD_KEY;
  if (!KEY) { res.status(503).json({ error: 'DASHBOARD_KEY is not set in Vercel' }); return; }
  if ((req.headers['x-key'] || '') !== KEY) { res.status(401).json({ error: 'wrong key' }); return; }
  if (!ready()) { res.status(503).json({ error: 'storage not connected' }); return; }
  const days = [...Array(30)].map((_, i) => day(Date.now() - i * 864e5)).reverse();
  const cmds = [['PFCOUNT', 'ag:uv:all'], ['GET', 'ag:view:all'], ['GET', 'ag:follow:all'], ['PFCOUNT', 'ag:fu:all'], ['GET', 'ag:show:all'], ['GET', 'ag:close:all']];
  for (const d of days) cmds.push(['PFCOUNT', `ag:uv:${d}`], ['GET', `ag:view:${d}`], ['GET', `ag:follow:${d}`], ['PFCOUNT', `ag:fu:${d}`]);
  const r = (await pipe(cmds)).map(x => +x || 0);
  res.status(200).json({
    total: { visitors: r[0], views: r[1], follows: r[2], followers: r[3], shown: r[4], closed: r[5] },
    days: days.map((d, i) => ({ d, visitors: r[6 + i * 4], views: r[7 + i * 4], follows: r[8 + i * 4], followers: r[9 + i * 4] })),
  });
};
