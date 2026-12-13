// Tiny Upstash Redis REST client (works with Vercel's Upstash/KV integration env vars). No dependencies.
const URL_ = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
async function pipe(cmds) {
  if (!URL_ || !TOKEN) throw new Error('storage not connected');
  const r = await fetch(URL_.replace(/\/$/, '') + '/pipeline', { method: 'POST', headers: { Authorization: 'Bearer ' + TOKEN, 'Content-Type': 'application/json' }, body: JSON.stringify(cmds) });
  if (!r.ok) throw new Error('storage ' + r.status);
  return (await r.json()).map(x => x.result);
}
const day = (t = Date.now()) => new Date(t + 2 * 3600e3).toISOString().slice(0, 10); // Kyiv-ish day
module.exports = { pipe, day, ready: () => !!(URL_ && TOKEN) };
