#!/usr/bin/env node
// Builds dist/game.zip for GamePix with index.html at the zip ROOT and forward-slash paths.
// Usage: node scripts/make-zip.mjs   (needs Node >= 22.2 for zlib.crc32)
import { readdirSync, readFileSync, statSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { deflateRawSync, crc32 } from 'node:zlib';

const root = new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
// Only what the game needs at runtime.
const INCLUDE = ['index.html', 'src', 'assets', 'vendor', 'style.css', 'favicon.ico'];
const SKIP = [/^assets[\\/]store[\\/]/, /\.(psd|aseprite|kra|wav)$/i, /(^|[\\/])\./];

const files = [];
const walk = (p) => {
  const rel = relative(root, p);
  if (SKIP.some((r) => r.test(rel))) return;
  if (statSync(p).isDirectory()) readdirSync(p).forEach((f) => walk(join(p, f)));
  else files.push(rel.split(sep).join('/'));
};
INCLUDE.map((f) => join(root, f)).filter(existsSync).forEach(walk);
if (!files.includes('index.html')) { console.error('index.html missing at project root'); process.exit(1); }

const locals = []; const centrals = []; let offset = 0;
for (const name of files) {
  const data = readFileSync(join(root, name));
  const comp = deflateRawSync(data, { level: 9 });
  const crc = crc32(data) >>> 0;
  const nameBuf = Buffer.from(name, 'utf8');
  const h = Buffer.alloc(30);
  h.writeUInt32LE(0x04034b50, 0); h.writeUInt16LE(20, 4); h.writeUInt16LE(0x0800, 6); h.writeUInt16LE(8, 8);
  h.writeUInt32LE(0, 10); h.writeUInt32LE(crc, 14); h.writeUInt32LE(comp.length, 18);
  h.writeUInt32LE(data.length, 22); h.writeUInt16LE(nameBuf.length, 26); h.writeUInt16LE(0, 28);
  locals.push(h, nameBuf, comp);
  const c = Buffer.alloc(46);
  c.writeUInt32LE(0x02014b50, 0); c.writeUInt16LE(20, 4); c.writeUInt16LE(20, 6); c.writeUInt16LE(0x0800, 8);
  c.writeUInt16LE(8, 10); c.writeUInt32LE(0, 12); c.writeUInt32LE(crc, 16); c.writeUInt32LE(comp.length, 20);
  c.writeUInt32LE(data.length, 24); c.writeUInt16LE(nameBuf.length, 28); c.writeUInt32LE(offset, 42);
  centrals.push(c, nameBuf);
  offset += 30 + nameBuf.length + comp.length;
}
const cd = Buffer.concat(centrals);
const end = Buffer.alloc(22);
end.writeUInt32LE(0x06054b50, 0); end.writeUInt16LE(files.length, 8); end.writeUInt16LE(files.length, 10);
end.writeUInt32LE(cd.length, 12); end.writeUInt32LE(offset, 16);
mkdirSync(join(root, 'dist'), { recursive: true });
const zip = Buffer.concat([...locals, cd, end]);
writeFileSync(join(root, 'dist', 'game.zip'), zip);
console.log(`dist/game.zip: ${files.length} files, ${(zip.length / 1024).toFixed(0)} KB, index.html at root`);
