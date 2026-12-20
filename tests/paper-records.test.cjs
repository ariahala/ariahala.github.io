const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');

const root = path.join(__dirname, '..');
const origin = 'https://ariahala.github.io';
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const listing = read('papers.html');
const sitemap = read('sitemap.xml');

test('each paper links to an open abstract and its own citation metadata', () => {
  const entries = [...listing.matchAll(/<li class="paper-entry".*?<\/li>/gs)];
  assert.ok(entries.length > 0);
  assert.doesNotMatch(listing, /paper-abstract|name="citation_/);
  const urls = new Set();
  for (const [entry] of entries) {
    const [, href, title] = entry.match(/<h3 class="paper-title"><a href="([^"]+)">(.*?)<\/a>/);
    const original = new URL(href, origin).pathname;
    const record = original.replace(/\.pdf$/, '.html');
    assert.ok(entry.includes('href=".' + record + '"'), record);
    const html = read(record);
    assert.ok(!urls.has(record), record);
    urls.add(record);
    assert.ok(sitemap.includes('<loc>' + origin + record + '</loc>'), record);
    assert.ok(html.includes('rel="canonical" href="' + origin + record + '"'), record);
    assert.ok(html.includes('<h1>' + title + '</h1>'), record);
    assert.match(html, /<section class="abstract">\s*<h2>Abstract<\/h2>\s*<p>.+<\/p>/);
    assert.doesNotMatch(html, /<details|noindex/);

    const values = name => [...html.matchAll(/<meta name="citation_(\w+)" content="([^"]+)">/g)]
      .filter(match => match[1] === name).map(match => match[2]);
    assert.deepEqual(values('title'), [title.replace(/<sup>(.*?)<\/sup>/g, '^{$1}')], record);
    assert.ok(values('author').includes('Aria Halavati'), record);
    assert.ok(html.includes('<p class="authors">' + values('author').join(', ') + '</p>'), record);
    assert.match(values('publication_date').join(), /^\d{4}(?:\/\d{1,2}\/\d{1,2})?$/);

    // Scholar associates the abstract and full text only within the same directory.
    const pdf = original === '/files/r9/singular-set-R9.pdf'
      ? '/files/r9/singular-set-R9-compact.pdf' : original;
    assert.deepEqual(values('pdf_url'), [origin + pdf], record);
    assert.ok(html.includes('href="' + path.basename(pdf) + '"'), record);
    const size = fs.statSync(path.join(root, pdf)).size;
    assert.ok(size > 0 && size < 5_000_000, pdf);
    for (const [, link] of html.matchAll(/\b(?:href|src)="([^"]+)"/g)) {
      const url = new URL(link, origin + record);
      if (url.origin === origin) assert.ok(fs.existsSync(path.join(root, url.pathname)), link);
    }
  }
});

test('the compact copy supplements the original paper and verification files', () => {
  const html = read('files/r9/singular-set-R9.html');
  assert.ok(html.includes('href="singular-set-R9.pdf"'));
  assert.ok(html.includes('href="classification-checks.zip"'));
  assert.ok(listing.includes('href="/files/r9/singular-set-R9.pdf"'));
});
