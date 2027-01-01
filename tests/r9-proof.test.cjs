const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { test } = require('node:test');

const read = file => fs.readFileSync(path.join(__dirname, '..', file));
const cones = read('projects/cones.html').toString();
const replay = read('files/r9/replay.txt').toString();

test('the three rank tests use the moment identities and feed the classification', () => {
  const edges = new Map([...cones.matchAll(/<article id="(step-\d+)" data-uses="([^"]*)">/g)]
    .map(([, id, inputs]) => [id, inputs.split(' ').filter(Boolean)]));
  const tests = ['step-6', 'step-7', 'step-8'];
  assert.deepEqual(edges.get('step-5'), ['step-3', 'step-4']);
  for (const id of tests) assert.deepEqual(edges.get(id), ['step-5']);
  assert.deepEqual(edges.get('step-9'), tests);
  assert.deepEqual([...cones.matchAll(/>(\d+) cases<\/span>/g)].map(m => Number(m[1])), [3, 17, 3]);
  assert.match(cones, /python3 -B classification-checks\.zip/);
});

test('each rank has its recorded number of identities and vanishing errors', () => {
  const rows = [...replay.matchAll(/^\d+ +rank (\d).*?target (D|1) .*zero residual$/gm)];
  assert.equal(rows.length, 23);
  for (const [rank, total, zeros] of [['2', 3, 0], ['3', 17, 1], ['4', 3, 1]]) {
    const group = rows.filter(row => row[1] === rank);
    assert.equal(group.length, total);
    assert.equal(group.filter(row => row[2] === 'D').length, zeros);
  }
  const folder = 'files/r9/checks/classification/';
  const sums = read(folder + 'SHA256SUMS').toString().trim().split('\n');
  for (const line of sums) {
    const [sha, file] = line.split('  ');
    assert.equal(createHash('sha256').update(read(folder + file)).digest('hex'), sha, file);
    if (file === 'witnesses.json.gz') assert.ok(replay.includes(sha));
  }
});

test('the project maps print the same page numbers as their PDF links', () => {
  const count = Number(cones.match(/(\d+) pages/)[1]);
  for (const name of ['structure', 'cones', 'r9', 'szekelyhidi', 'foliation', 'exceptional']) {
    const html = read('projects/' + name + '.html').toString();
    assert.ok(html.includes(count + ' pages'), name);
    for (const [, target, label] of html.matchAll(/singular-set-R9\.pdf#page=(\d+)"[^>]*>([^<]*)/g)) {
      assert.ok(+target > 0 && +target <= count, name + ' ' + label);
      const printed = label.match(/\bpp?\. (\d+)/);
      if (printed) assert.equal(printed[1], target, name + ' ' + label);
    }
  }
});
