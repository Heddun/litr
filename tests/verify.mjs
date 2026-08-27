import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const root = path.resolve(import.meta.dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'manifest.webmanifest'), 'utf8'));

assert.match(html, /<title>LITR — Color Sort Puzzle<\/title>/);
assert.match(html, /rel="canonical" href="https:\/\/litr\.heddun\.no\/"/);
assert.match(html, /rel="manifest" href="\/manifest\.webmanifest"/);
assert.match(html, /navigator\.serviceWorker\.register\('\/sw\.js'\)/);
assert.match(html, /class="brandName">LITR<\/span>/);
assert.match(html, /\[hidden\]\{ display:none !important; \}/);
assert.doesNotMatch(html, /user-scalable=no|maximum-scale=/);
assert.doesNotMatch(html, /chatgpt\.site|claude\.ai/i);

assert.equal(manifest.id, '/');
assert.equal(manifest.short_name, 'LITR');
assert.equal(manifest.start_url, '/');
assert.equal(manifest.scope, '/');
assert.equal(manifest.display, 'standalone');
assert.ok(manifest.icons.some(icon => icon.sizes === '192x192'));
assert.ok(manifest.icons.some(icon => icon.sizes === '512x512' && icon.purpose === 'any'));
assert.ok(manifest.icons.some(icon => icon.purpose === 'maskable'));

for (const relative of [
  'icon.svg',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/icon-maskable-512.png',
  'og-image.png',
  'robots.txt',
  'sitemap.xml',
  'sw.js',
  'vercel.json'
]) {
  assert.ok(fs.existsSync(path.join(root, relative)), `${relative} is missing`);
}

const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(match => match[1]);
assert.ok(scripts.length >= 2);
for (const [index, script] of scripts.entries()) {
  new vm.Script(script, { filename: `inline-script-${index + 1}.js` });
}

console.log('LITR static checks passed.');
