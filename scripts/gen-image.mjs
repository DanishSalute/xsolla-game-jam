#!/usr/bin/env node
// Terminal-only image generator (jam-image via the Xsolla gateway). NEVER import this from game code.
// Usage: node scripts/gen-image.mjs "<what to draw>" assets/sprites/player.png [--no-style]
// Prepends the STYLE line from JAM.md so all three teammates get consistent art.
// Costs ~US$0.04 per image from the runner's own jam budget — one image per call.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';

const [prompt, out, flag] = process.argv.slice(2);
if (!prompt || !out) {
  console.error('Usage: node scripts/gen-image.mjs "<what to draw>" <out.png> [--no-style]');
  process.exit(1);
}
const base = process.env.ANTHROPIC_BASE_URL;
const token = process.env.ANTHROPIC_AUTH_TOKEN;
if (!base || !token) {
  console.error('ANTHROPIC_BASE_URL / ANTHROPIC_AUTH_TOKEN not set. Run the jam setup-claude script first.');
  process.exit(1);
}

let style = '';
if (flag !== '--no-style') {
  const m = readFileSync(new URL('../JAM.md', import.meta.url), 'utf8').match(/^`STYLE:`\s*(.+)$/m);
  if (m && !m[1].includes('TBD')) style = m[1].replace(/[`_]/g, '').trim();
}
const fullPrompt = style ? `${prompt}. Style: ${style}` : prompt;

const res = await fetch(`${base.replace(/\/$/, '')}/v1/images/generations`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
  body: JSON.stringify({ model: 'jam-image', prompt: fullPrompt }),
});
const json = await res.json().catch(() => ({}));
const b64 = json?.data?.[0]?.b64_json;
if (!b64) {
  console.error(`No image returned (HTTP ${res.status}):`, json?.error?.message ?? JSON.stringify(json).slice(0, 500));
  process.exit(1);
}
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, Buffer.from(b64, 'base64'));
console.log(`Saved ${out}${style ? ' (with JAM.md style)' : ''}`);
