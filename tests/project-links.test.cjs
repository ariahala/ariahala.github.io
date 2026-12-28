const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');

const root = path.join(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const weightedPage = 'vortex-stability/weighted-inequalities.html';
const weighted = 'projects/' + weightedPage;
const weightedSteps = [
  'proof', 'admissible', 'poincare', 'homogeneous', 'potentials', 'cancellation', 'epsilon', 'elliptic', 'comparison',
];

// Other sites link directly to the joint projects, independent of our own menu.
test('published project pages and bookmarks still exist', () => {
  const bookmarks = {
    'projects.html': [
      'cylindrical-singularities', 'r9', 'halavati-spolaor-analyticity', 'halavati-spolaor-cylindrical',
      'anisotropic-minimal-surfaces', 'anisotropic-removability', 'anisotropic-weyl', 'anisotropic-genus',
      'diffuse-approximations', 'geodesic-limits', 'excess-decay', 'vortex-stability', 'weighted-inequalities',
    ],
    'projects/r9.html': ['files', 'ai-disclosure', 'illustrations'],
    'projects/structure.html': ['uniqueness', 'types', 'step-12'],
    'projects/exceptional.html': ['uniqueness', 'stationary', 'cyclic-family', 'scherk', 'six-rays', 'persistence'],
    'projects/analyticity.html': ['proof', 'slices', 'estimates', 'traces', 'ai-disclosure'],
    'projects/analyticity-lean.html': ['analyticity', 'schauder', 'theorem-a'],
    'projects/cylindrical.html': ['proof', 'connector', 'end', 'gluing', 'ai-disclosure'],
    'projects/anisotropic-genus.html': ['proof', 'replacements', 'removability', 'lifting', 'theorem-2-6'],
    'projects/anisotropic-weyl.html': ['proof', 'weyl-law', 'realization', 'equidistribution', 'ai-disclosure'],
    'projects/anisotropic-removability.html': ['proof', 'weights', 'stable', 'finite-genus', 'simon-smith', 'widths', 'ai-disclosure'],
    'projects/anisotropic-removability-lean.html': ['stability', 'finite-genus', 'theorem-1-1', 'theorem-1-2'],
    'files/papers/removable-singularities/PROOF_MAP.html': ['building-the-weight', 'the-weighted-inequality', 'what-the-estimate-rules-out', 'results-by-number'],
    'files/papers/removable-singularities/guides/separation.html': ['gap-demo', 'gap-demo-input', 'one-update-in-section-6'],
    'projects/geodesic-limits.html': ['proof', 'discrepancy', 'turning', 'pairing', 'theorem-a', 'ai-disclosure'],
    'projects/excess-decay.html': ['proof', 'tilt-decay', 'blow-down', 'rigidity'],
    'projects/vortex-stability.html': ['proof', 'weights', 'selection', 'stability', 'weighted-inequalities'],
    [weighted]: weightedSteps,
  };
  for (const [file, ids] of Object.entries(bookmarks)) {
    const html = read(file);
    for (const id of ids) assert.ok(html.includes('id="' + id + '"'), file + '#' + id);
  }
});

test('the removability Lean maps connect each result to the paper and the public source', () => {
  const file = 'projects/anisotropic-removability-lean.html';
  const html = read(file);
  const repo = 'https://github.com/lwmath/RemovableSingularity';
  const steps = [...html.matchAll(/<article id="([^"]+)" data-uses="([^"]*)">(.*?)<\/article>/gs)];
  const ids = steps.map(([, id]) => id).sort();
  const nodes = [...html.matchAll(/<a class="node[^"]*"[^>]+href="#([^"]+)"/g)];
  const options = [...html.matchAll(/<option value="([^"]+)"/g)];
  assert.deepEqual(nodes.map(([, id]) => id).sort(), ids);
  assert.deepEqual(options.map(([, id]) => id).sort(), ids);
  for (const [, id, uses, body] of steps) {
    for (const input of uses.split(' ').filter(Boolean)) assert.ok(ids.includes(input), id + ' uses ' + input);
    assert.match(body, /removable-singularities\.pdf#page=\d+/, id);
    const sources = [...body.matchAll(/<li><a href="([^"]+)"/g)];
    assert.ok(sources.length, id);
    for (const [, url] of sources) {
      assert.ok(url.startsWith(repo + '/blob/'), url);
      assert.match(url, /\/blob\/[0-9a-f]{40}\/RemovableSingularityLean\/.+\.lean#L\d+$/);
    }
  }
  for (const [id, name] of [['theorem-1-1', 'main'], ['theorem-1-2', 'topthm']]) {
    assert.ok(steps.find(step => step[1] === id)?.[3].includes(`title="${name}"`), id);
  }
  for (const page of ['projects.html', 'papers.html', 'projects/anisotropic-removability.html', 'files/papers/removable-singularities.html']) {
    assert.ok(read(page).includes(path.basename(file)), page);
    assert.ok(read(page).includes(`href="${repo}"`), page);
  }
  assert.ok(read('sitemap.xml').includes('/' + file + '</loc>'));
});

test('the earlier anisotropic proof maps link to the corresponding extensions', () => {
  for (const [page, step, target] of [
    ['genus', 'removability', 'weights'],
    ['genus', 'removability', 'stable'],
    ['genus', 'smooth', 'simon-smith'],
    ['weyl', 'realization', 'widths'],
  ]) {
    const article = read(`projects/anisotropic-${page}.html`).split(`<article id="${step}"`)[1]?.split('</article>')[0];
    assert.ok(article?.includes(`anisotropic-removability.html#${target}"`), `${page}#${step} → ${target}`);
  }
});

test('weighted inequalities is a subproject of Vortex stability', () => {
  const vortex = read('projects.html').match(/<article\b[^>]*\sid="vortex-stability".*?<\/article>/s)?.[0] || '';
  const section = vortex.match(/<section\b[^>]*\sid="weighted-inequalities".*?<\/section>/s)?.[0] || '';
  assert.ok(section.includes(`href="/${weighted}"`), 'subproject link inside the Vortex stability article');

  const parent = read('projects/vortex-stability.html');
  for (const hash of ['', '#comparison']) {
    assert.ok(parent.includes(`href="${weightedPage}${hash}"`), 'Vortex stability → ' + weighted + hash);
  }

  const menu = read('js/navigation.js').match(/href="\/projects\/vortex-stability\.html".*?<\/div>/s)?.[0] || '';
  for (const hash of ['', '#poincare', '#comparison']) {
    assert.ok(menu.includes(`href="/${weighted}${hash}"`), 'Vortex stability submenu → ' + weighted + hash);
  }
  const subproject = read(weighted);
  assert.ok(subproject.includes('href="/projects/vortex-stability.html"'), 'back to Vortex stability');
  assert.ok(subproject.includes('href="/projects.html#weighted-inequalities"'), 'back to the subproject listing');
  for (const id of weightedSteps) assert.ok(subproject.includes(`href="#${id}"`), 'proof map → #' + id);
});

test('project links, diagrams, and proof steps have local targets', () => {
  const pages = ['projects', 'files/papers/removable-singularities'].flatMap(dir =>
    fs.readdirSync(path.join(root, dir), { recursive: true })
      .filter(file => file.endsWith('.html')).map(file => dir + '/' + file.replaceAll(path.sep, '/')));
  const origin = 'https://ariahala.github.io';
  for (const file of ['projects.html', 'papers.html', 'ginzburg-landau.html', 'js/navigation.js', ...pages]) {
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

test('research drafts and papers share one descending sequence', () => {
  const lists = [...read('papers.html').matchAll(/<ol class="paper-list"([^>]*)>(.*?)<\/ol>/gs)];
  assert.equal(lists.length, 2);
  const counts = lists.map(([, , html]) => (html.match(/<li class="paper-entry"/g) || []).length);
  let next = counts[0] + counts[1];
  for (const [i, [, attrs]] of lists.entries()) {
    assert.match(attrs, /\breversed\b/);
    const start = attrs.match(/\bstart="(\d+)"/)?.[1];
    assert.equal(Number(start ?? counts[i]), next, 'Keep the first list’s start equal to the total entry count');
    next -= counts[i];
  }
});
