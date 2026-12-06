// Reports this project's session usage from Claude Code's records. Reads only; writes nothing.
// usage.mjs               list sessions, newest first
// usage.mjs <id> [<id>]   report each session (main and agents apart), then the total
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { homedir } from 'node:os';

const root = join(process.env.CLAUDE_CONFIG_DIR || join(homedir(), '.claude'), 'projects');
const dir = join(root, process.cwd().replace(/[^A-Za-z0-9]/g, '-'));
const F = ['input_tokens', 'output_tokens', 'cache_read_input_tokens', 'cache_creation_input_tokens'];
const stop = (msg, code = 1) => { console.error(msg); process.exit(code); };
const read = (p) => readFileSync(p, 'utf8').split('\n').map((l) => { try { return JSON.parse(l); } catch { return null; } }).filter((r) => r && typeof r === 'object');
const blank = () => ({ n: 0, ...Object.fromEntries(F.map((f) => [f, 0])) });
const num = (v) => (typeof v === 'number' && Number.isFinite(v) ? v : 0);

// Tokens per model; a repeated message id counts once, with its last record's figures.
function sum(recs) {
  const seen = new Map(); let k = 0;
  for (const r of recs) {
    const m = r.message;
    if (r.type === 'assistant' && m && m.usage && typeof m.usage === 'object') seen.set(m.id ?? `#${k++}`, [m.model || '?', m.usage]);
  }
  const t = {};
  for (const [model, u] of seen.values()) { const a = (t[model] ??= blank()); a.n++; for (const f of F) a[f] += num(u[f]); }
  return { t, n: seen.size };
}
const add = (a, b) => { for (const [m, x] of Object.entries(b)) { const y = (a[m] ??= blank()); for (const f of ['n', ...F]) y[f] += x[f]; } };
const line = (m, x) => `    ${m}: in ${x.input_tokens}, out ${x.output_tokens}, cache read ${x.cache_read_input_tokens}, cache write ${x.cache_creation_input_tokens}, messages ${x.n}`;
const show = (label, { t, n }) => {
  if (!n) { process.exitCode = 1; return console.log(`  ${label}: no usage could be read`); }
  console.log(`  ${label}: ${n} messages (tokens summed from the session records)`);
  for (const [m, x] of Object.entries(t).sort()) console.log(line(m, x));
};

// Recorded only from the last cost-state, and only if no assistant record follows it.
function cost(recs) {
  const i = recs.map((r) => r.type).lastIndexOf('cost-state');
  if (i < 0) return {};
  const amt = typeof recs[i].totalCostUSD === 'number' ? recs[i].totalCostUSD : undefined;
  return { amt, rec: amt !== undefined && !recs.slice(i + 1).some((r) => r.type === 'assistant') };
}
const usd = (v) => `$${v.toFixed(2)}`;
const costText = (c) => c.rec ? `${usd(c.amt)} recorded (from the session's last cost-state)`
  : `missing${c.amt === undefined ? '' : ` (last cost-state ${usd(c.amt)} covers the session up to its time)`}`;
const stamps = (recs) => recs.map((r) => Date.parse(r.timestamp)).filter(Number.isFinite);

const ids = process.argv.slice(2);
const bad = ids.find((id) => !/^[A-Za-z0-9-]+$/.test(id));
if (bad !== undefined) stop(`Not a session id (letters, digits and hyphens only): ${JSON.stringify(bad)}. Nothing was read.`, 2);
if (!existsSync(dir)) stop(`Records folder not found: ${dir}. Use the human's /usage instead.`);

if (!ids.length) {
  const rows = readdirSync(dir).filter((f) => f.endsWith('.jsonl')).map((f) => {
    const recs = read(join(dir, f));
    return { id: f.slice(0, -6), start: recs.find((r) => r.timestamp)?.timestamp ?? '', br: [...new Set(recs.map((r) => r.gitBranch).filter(Boolean))], n: sum(recs).n, c: cost(recs) };
  }).sort((a, b) => (a.start < b.start ? 1 : -1));
  for (const r of rows) console.log(`${r.id}  start ${r.start || 'unknown'}  branches ${r.br.join(',') || 'none'}  ${r.n} messages  cost ${r.c.rec ? usd(r.c.amt) + ' recorded' : 'missing'}`);
} else {
  const grand = {}; const costs = [];
  for (const id of ids) {
    const file = join(dir, `${id}.jsonl`);
    if (!existsSync(file)) stop(`Session not found: ${file}`);
    const recs = read(file); const c = cost(recs); costs.push(c);
    console.log(`\nSession ${id}`);
    const main = sum(recs); show('main session', main); add(grand, main.t);
    const sub = join(dir, id, 'subagents');
    for (const f of existsSync(sub) ? readdirSync(sub).filter((x) => /^agent-.*\.jsonl$/.test(x)).sort() : []) {
      let meta = {}; try { meta = JSON.parse(readFileSync(join(sub, f.replace(/\.jsonl$/, '.meta.json')), 'utf8')); } catch { /* no meta */ }
      const ar = read(join(sub, f)); const s = sum(ar); const ts = stamps(ar);
      const mins = ts.length ? `, ${((Math.max(...ts) - Math.min(...ts)) / 60000).toFixed(1)} min first to last record` : '';
      show(`agent ${f.slice(6, -6)} (${meta.agentType ?? '?'}, ${meta.model ?? '?'}, "${String(meta.description ?? '').slice(0, 60)}"${mins})`, s); add(grand, s.t);
    }
    console.log(`  cost: ${costText(c)}`);
  }
  const got = costs.filter((c) => c.rec);
  console.log('\nTotal across sessions (tokens summed from the session records)');
  for (const [m, x] of Object.entries(grand).sort()) console.log(line(m, x));
  const tot = got.reduce((s, c) => s + c.amt, 0);
  console.log(`  cost: ${got.length === costs.length ? `${usd(tot)} recorded` : `missing${got.length ? ` (partial: ${usd(tot)} recorded)` : ''}`}`);
}
