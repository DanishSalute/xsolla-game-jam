#!/usr/bin/env node
// Onboarding gate for AI contributors (see CONTRACT.md).
//   node scripts/onboard-check.mjs            SessionStart hook: one line if onboarded, else instructions
//   node scripts/onboard-check.mjs --status   full report
//   node scripts/onboard-check.mjs --install  add missing marketplaces + install missing plugins (user scope)
//   node scripts/onboard-check.mjs --ack <name> <A|B|C>   record that the contract was read
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import os from 'node:os';

const root = process.env.CLAUDE_PROJECT_DIR || process.cwd();
const p = (f) => join(root, f);
const readJson = (f) => { try { return JSON.parse(readFileSync(f, 'utf8')); } catch { return null; } };

const settings = readJson(p('.claude/settings.json')) || {};
const wanted = Object.entries(settings.enabledPlugins || {}).filter(([, on]) => on).map(([id]) => id);
const markets = settings.extraKnownMarketplaces || {};
const cfgDir = process.env.CLAUDE_CONFIG_DIR || join(os.homedir(), '.claude');
const installed = Object.keys(readJson(join(cfgDir, 'plugins', 'installed_plugins.json'))?.plugins || {});
const missing = wanted.filter((id) => !installed.includes(id));

const contractHash = existsSync(p('CONTRACT.md'))
  ? createHash('sha1').update(readFileSync(p('CONTRACT.md'), 'utf8').replace(/\r\n/g, '\n')).digest('hex').slice(0, 8)
  : 'none';
const markerFile = p('.claude/onboarded.local.json');
const marker = readJson(markerFile);
const acked = marker && marker.contract === contractHash;
const cavemanMode = readJson(p('.caveman.json'))?.defaultMode || '?';

const args = process.argv.slice(2);

if (args[0] === '--install') {
  // shell:true lets Windows resolve claude.exe or claude.cmd, whichever the installer made.
  const run = (a) => {
    console.log(`> claude ${a.join(' ')}`);
    const r = spawnSync('claude', a, { stdio: 'inherit', shell: true });
    return r.status === 0;
  };
  let ok = true;
  for (const id of missing) {
    const mk = id.split('@')[1];
    const repo = markets[mk]?.source?.repo;
    if (repo) run(['plugin', 'marketplace', 'add', repo]); // harmless if already added
    ok = run(['plugin', 'install', id]) && ok;
  }
  console.log(missing.length ? (ok ? 'Installed. Restart Claude Code so the plugins load.' : 'Some installs failed - see above.') : 'All plugins already installed.');
  process.exit(ok ? 0 : 1);
}

if (args[0] === '--ack') {
  const [name, lane] = args.slice(1);
  if (!name || !/^[ABC]$/i.test(lane || '')) { console.log('usage: --ack <name> <A|B|C>'); process.exit(1); }
  writeFileSync(markerFile, JSON.stringify({ name, lane: lane.toUpperCase(), contract: contractHash, at: new Date().toISOString() }, null, 2) + '\n');
  console.log(`Onboarded ${name} (lane ${lane.toUpperCase()}), contract ${contractHash}.${missing.length ? ' Plugins still missing: ' + missing.join(', ') : ''}`);
  process.exit(0);
}

const ready = acked && missing.length === 0;
if (ready && args[0] !== '--status') {
  console.log(`Onboarded: ${marker.name} lane ${marker.lane} | contract ${contractHash} | caveman ${cavemanMode} (auto)`);
  process.exit(0);
}

console.log(ready ? '== Onboarding: complete ==' : '== ONBOARDING REQUIRED (CONTRACT.md) ==');
console.log(`Contract: ${acked ? 'acknowledged' : marker ? `CHANGED since you acked (${marker.contract} -> ${contractHash})` : 'not acknowledged'}`);
console.log(`Plugins: ${missing.length ? 'MISSING ' + missing.join(', ') : 'all installed (' + wanted.join(', ') + ')'}`);
console.log(`Caveman default: ${cavemanMode} (from .caveman.json + CAVEMAN_DEFAULT_MODE)`);
if (!ready) console.log('Agent: run /jam-onboard before any other work. Do not edit code until it is done.');
