// POST /api/track  {k:'view'|'follow'|'show'|'close', v:'<random visitor id>'}
const { pipe, day } = require('./_db');
const KINDS = new Set(['view', 'follow', 'show', 'close']);
module.exports = async (req, res) => {
  if (req.method !== 'POST') { res.status(405).end(); return; }
  try {
    let b = req.body; if (typeof b === 'string') { try { b = JSON.parse(b); } catch { b = {}; } }
    const k = String((b && b.k) || ''), v = String((b && b.v) || '').replace(/[^\w-]/g, '').slice(0, 40);
    if (!KINDS.has(k) || !v) { res.status(204).end(); return; }
    const d = day(), cmds = [['INCR', `ag:${k}:${d}`], ['INCR', `ag:${k}:all`]];
    if (k === 'view') cmds.push(['PFADD', `ag:uv:${d}`, v], ['PFADD', 'ag:uv:all', v]);
    if (k === 'follow') cmds.push(['PFADD', `ag:fu:${d}`, v], ['PFADD', 'ag:fu:all', v]);
    for (const c of cmds.filter(c => c[0] === 'INCR' && !c[1].endsWith(':all'))) cmds.push(['EXPIRE', c[1], 400 * 86400]);
    await pipe(cmds);
    res.status(204).end();
  } catch { res.status(204).end(); }
};
