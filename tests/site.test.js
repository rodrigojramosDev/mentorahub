'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');

test('HTML declares Brazilian Portuguese, viewport, description and main landmark', () => {
  const html = read('index.html');
  assert.match(html, /<html lang="pt-BR">/);
  assert.match(html, /name="viewport"/);
  assert.match(html, /name="description"/);
  assert.match(html, /<main id="conteudo">/);
  assert.match(html, /href="#conteudo"/);
});

test('HTML has no inline event handlers or placeholder links', () => {
  const html = read('index.html');
  assert.doesNotMatch(html, /\son(click|load|error|mouseover)\s*=/i);
  assert.doesNotMatch(html, /href\s*=\s*["']#["']/i);
  assert.match(html, /rel="noopener noreferrer"/);
});

test('impact data is not presented as verified without evidence', () => {
  const impact = JSON.parse(read('data/impact.json'));
  assert.equal(impact.status, 'pending_validation');
  assert.equal(impact.periodStart, null);
  assert.equal(impact.periodEnd, null);
  assert.equal(impact.lastUpdated, null);
  assert.deepEqual(impact.indicators, []);
});

test('personal profiles are not published before authorization review', () => {
  const team = JSON.parse(read('data/team.json'));
  assert.equal(team.status, 'pending_authorization_review');
  assert.deepEqual(team.people, []);
});

test('scripts and styles are external files', () => {
  const html = read('index.html');
  assert.match(html, /href="assets\/css\/styles\.css"/);
  assert.match(html, /src="assets\/js\/main\.js" defer/);
  assert.ok(fs.existsSync(path.join(root, 'assets/css/styles.css')));
  assert.ok(fs.existsSync(path.join(root, 'assets/js/main.js')));
});
