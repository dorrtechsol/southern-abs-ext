import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve('site');
function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap(item => item.isDirectory() ? walk(path.join(dir, item.name)) : [path.join(dir, item.name)]);
}
const pages = walk(root).filter(file => file.endsWith('.html'));
let references = 0;
for (const file of pages) {
  const html = fs.readFileSync(file, 'utf8');
  assert.equal((html.match(/<h1\b/g) || []).length, 1, `${file}: expected one h1`);
  assert(!html.includes('{{base}}'), `${file}: unresolved base URL`);
  assert(!html.includes('wpcf7'), `${file}: legacy form markup`);
  assert(!/[\u00c3\u00c2]|â€™|â€“|â€œ/.test(html), `${file}: possible encoding corruption`);
  for (const match of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
    const url = match[1];
    if (/^(?:https?:|tel:|mailto:|data:)/.test(url)) continue;
    const [rel, fragment] = url.split('#');
    let target = path.resolve(path.dirname(file), rel || path.basename(file));
    assert(target.startsWith(root + path.sep) || target === root, `${file}: reference escapes site`);
    if (fs.existsSync(target) && fs.statSync(target).isDirectory()) target = path.join(target, 'index.html');
    assert(fs.existsSync(target), `${file}: missing ${url}`);
    if (fragment && target.endsWith('.html')) {
      assert(fs.readFileSync(target, 'utf8').includes(`id="${fragment}"`), `${file}: missing fragment ${url}`);
    }
    references++;
  }
}
assert.equal(pages.length, 18, 'Expected 18 generated pages');
const config = fs.readFileSync('assets/config.js', 'utf8');
assert(config.includes('preview: true'), 'Keep this staging build in preview mode');
console.log(`Passed: ${pages.length} pages, ${references} local references, staging mode, and UTF-8 content.`);
