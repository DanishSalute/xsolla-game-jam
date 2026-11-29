#!/usr/bin/env node
// Static gate for /jam-review and /jam-ship. Prints only problems + one summary line, so the
// agent spends ~50 tokens instead of reading diffs and running five commands.
// Usage: node scripts/check.mjs [--lane A|B|C] [--base origin/main]
// Exit 1 on FAIL. Always prints `diff-id: <hash>` (identifies the exact change under test).
import { execSync, spawnSync } from 'node:child_process';
import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';

const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const git = (c) => execSync(`git ${c}`, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 64 * 1024 * 1024 }).trim();
const out = { fail: [], warn: [] };
const fail = (m) => out.fail.push(m), warn = (m) => out.warn.push(m);

const base = arg('--base', 'origin/main');
let mb;
try { mb = git(`merge-base HEAD ${base}`); } catch { mb = git('rev-parse HEAD'); warn(`no ${base}; diffing against HEAD`); }
const branch = git('branch --show-current');

// Changed = committed on branch + staged + unstaged + untracked.
const tracked = git(`diff --name-only ${mb}`).split('\n').filter(Boolean);
const untracked = git('ls-files --others --exclude-standard').split('\n').filter(Boolean);
const files = [...new Set([...tracked, ...untracked])].filter((f) => existsSync(f));

// diff-id: hash of the full change, so later stages can tell if anything moved since test/review.
const h = createHash('sha1').update(git(`diff ${mb} --binary`));
for (const f of untracked) if (existsSync(f)) h.update(f).update(readFileSync(f));
const diffId = h.digest('hex').slice(0, 8);

// Lane: --lane, else from the scope card whose `branch:` matches the current branch.
let lane = arg('--lane');
if (!lane && existsSync('tasks')) {
  for (const c of readdirSync('tasks').filter((n) => n.endsWith('.md'))) {
    const m = readFileSync(`tasks/${c}`, 'utf8').match(/lane:\s*([ABC])\b.*branch:\s*(\S+)/i);
    if (m && m[2] === branch) { lane = m[1].toUpperCase(); break; }
  }
}
const LANES = {
  A: [/^src\/game\//, /^src\/main\.js$/],
  B: [/^src\/fx\//, /^assets\/fx\//, /\.(glsl|frag|vert)$/],
  C: [/^src\/ui\//, /^src\/sdk\//, /^assets\//, /^index\.html$/],
};
const owner = (f) => (LANES.B.some((r) => r.test(f)) ? 'B' : LANES.A.some((r) => r.test(f)) ? 'A' : LANES.C.some((r) => r.test(f)) ? 'C' : null);
const SHARED = [/^TASKS\.md$/, /^DECISIONS\.md$/, /^tasks\//, /^src\/core\/config\.js$/];

for (const f of files) {
  const o = owner(f);
  if (f === 'src/core/events.js') warn(`${f}: contract change - needs DECISIONS.md entry + teammate ping`);
  else if (lane && o && o !== lane) fail(`${f}: lane ${o} file, branch is lane ${lane}`);
  else if (!o && !SHARED.some((r) => r.test(f))) warn(`${f}: shared/infra file`);
}
if (!lane) warn('lane unknown (no --lane, no matching tasks/*.md card) - lane check skipped');

// Syntax + size.
for (const f of files.filter((n) => /\.(m?js)$/.test(n))) {
  const r = spawnSync(process.execPath, ['--check', f], { encoding: 'utf8' });
  if (r.status !== 0) fail(`${f}: syntax - ${(r.stderr.split('\n').find((l) => /Error/.test(l)) || 'node --check failed').trim()}`);
  const lines = readFileSync(f, 'utf8').split('\n').length;
  if (lines > 300 && f.startsWith('src/')) warn(`${f}: ${lines} lines (>300, split it)`);
}

// Added lines only: secrets, runtime CDNs, image API in game code, leftover debug.
let added = git(`diff ${mb} -U0`).split('\n');
for (const f of untracked) if (existsSync(f) && statSync(f).size < 500_000 && !/\.(png|jpe?g|webp|ogg|mp3|wav|zip|glb)$/i.test(f))
  added.push(`+++ b/${f}`, ...readFileSync(f, 'utf8').split('\n').map((l) => '+' + l));
let cur = '';
for (const l of added) {
  if (l.startsWith('+++ b/')) { cur = l.slice(6); continue; }
  if (!l.startsWith('+') || l.startsWith('+++')) continue;
  const s = l.slice(1);
  if (/sk-[a-z0-9-]{16,}|auth_token\s*[:=]|api[_-]?key\s*[:=]\s*['"][^'"]{8,}|bearer\s+[a-z0-9._-]{16,}/i.test(s)) fail(`${cur}: possible secret`);
  const game = cur.startsWith('src/') || cur === 'index.html';
  if (game && /(unpkg\.com|jsdelivr|esm\.sh|skypack|cdnjs)/i.test(s)) fail(`${cur}: runtime CDN - vendor it`);
  if (game && /images\/generations|ANTHROPIC_/i.test(s)) fail(`${cur}: image API / key env in game code`);
  if (game && /\bdebugger\b/.test(s)) fail(`${cur}: debugger statement`);
}

// Event names emitted/subscribed as string literals must exist in the contract.
if (existsSync('src/core/events.js')) {
  const contract = readFileSync('src/core/events.js', 'utf8');
  for (const f of files.filter((n) => n.startsWith('src/') && n.endsWith('.js') && n !== 'src/core/events.js')) {
    for (const m of readFileSync(f, 'utf8').matchAll(/\.(?:emit|on|off|once)\(\s*['"]([\w:-]+)['"]/g))
      if (!contract.includes(`'${m[1]}'`) && !contract.includes(`"${m[1]}"`)) fail(`${f}: event '${m[1]}' not in src/core/events.js`);
  }
}

for (const m of out.fail) console.log('FAIL ' + m);
for (const m of out.warn) console.log('WARN ' + m);
console.log(`diff-id: ${diffId}  branch: ${branch}  lane: ${lane || '?'}  files: ${files.length}`);
console.log(out.fail.length ? `check: FAIL (${out.fail.length})` : 'check: PASS');
process.exit(out.fail.length ? 1 : 0);
