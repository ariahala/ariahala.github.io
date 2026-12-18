const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');

const root = path.join(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');

// Other sites link directly to the joint projects, independent of our own menu.
test('published project pages and bookmarks still exist', () => {
  const bookmarks = {
    'projects.html': ['r9', 'halavati-spolaor-analyticity', 'halavati-spolaor-cylindrical'],
    'projects/r9.html': ['files', 'ai-disclosure'],
    'projects/analyticity.html': ['proof', 'slices', 'estimates', 'traces', 'ai-disclosure'],
    'projects/analyticity-lean.html': ['analyticity', 'schauder', 'theorem-a'],
    'projects/cylindrical.html': ['proof', 'connector', 'end', 'gluing', 'ai-disclosure'],
  };
  for (const [file, ids] of Object.entries(bookmarks)) {
    const html = read(file);
    for (const id of ids) assert.ok(html.includes('id="' + id + '"'), file + '#' + id);
  }
});

test('project links, diagrams, and proof steps have local targets', () => {
  const pages = fs.readdirSync(path.join(root, 'projects'))
    .filter(file => file.endsWith('.html')).map(file => 'projects/' + file);
  const origin = 'https://ariahala.github.io';
  for (const file of ['projects.html', 'papers.html', 'js/navigation.js', ...pages]) {
    for (const [, href] of read(file).matchAll(/\b(?:href|src)="([^"]+)"/g)) {
      const url = new URL(href, origin + '/' + file);
      if (url.origin !== origin) continue;
      const target = decodeURIComponent(url.pathname);
      assert.ok(fs.existsSync(path.join(root, target)), file + ' → ' + href);
      if (url.hash && target.endsWith('.html')) {
        const id = decodeURIComponent(url.hash.slice(1));
        assert.ok(read(target).includes('id="' + id + '"'), file + ' → ' + href);
      }
    }
  }
});
