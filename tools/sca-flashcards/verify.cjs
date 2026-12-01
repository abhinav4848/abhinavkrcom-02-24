// Node standard-library checks. No browser or third-party packages required.
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const repoApp = path.resolve(__dirname, '../../public_html/projects/sca-flashcards');
const root = fs.existsSync(repoApp) ? repoApp : path.resolve(__dirname, '..');
const withoutImages = process.argv.includes('--without-images');
const read = name => fs.readFileSync(name.startsWith('tools/') ? path.join(__dirname, name.slice(6)) : path.join(root, name), 'utf8');
const html = read('index.html');
const scripts = [...html.matchAll(/<script\b[^>]*\bsrc="([^"]+)"[^>]*>/g)].map(match => match[1]);

class Element {
  constructor(tagName = 'div') {
    Object.assign(this, { tagName, children: [], dataset: {}, style: {}, value: '', checked: false,
      hidden: false, open: false, clientWidth: 850, clientHeight: 770, handlers: new Map() });
    const classes = new Set();
    this.classList = {
      add: value => classes.add(value), remove: value => classes.delete(value),
      toggle(value, active) { if (active) classes.add(value); else classes.delete(value); }
    };
  }
  append(...children) { this.children.push(...children); }
  replaceChildren(...children) { this.children = children; }
  setAttribute(key, value) { this[key] = value; }
  addEventListener(type, handler) {
    if (!this.handlers.has(type)) this.handlers.set(type, []);
    this.handlers.get(type).push(handler);
  }
  async emit(type, details = {}) {
    const event = { target: this, preventDefault() {}, ...details };
    for (const handler of this.handlers.get(type) || []) await handler(event);
  }
  showModal() { this.open = true; }
  close() { this.open = false; }
  scrollTo() {}
  focus() { this.focused = true; }
  matches(selector) { return selector.split(',').includes(this.tagName); }
}

function createHarness({ storage = new Map(), systemDark = false, failStorage = false, protocol = 'https:' } = {}) {
  const controls = new Map();
  for (const match of html.matchAll(/<([a-z][a-z0-9]*)\b[^>]*\bid="([^"]+)"/g)) controls.set(`#${match[2]}`, new Element(match[1]));
  controls.set('.related-pane', new Element('aside'));
  const rootElement = new Element('html');
  const body = new Element('body');
  const head = new Element('head');
  const documentEvents = new Element();
  const windowEvents = new Element();
  const quickSearches = [...html.matchAll(/data-query="([^"]+)"/g)].map(match => {
    const control = new Element('button'); control.dataset.query = match[1]; return control;
  });
  const media = { matches: systemDark, addEventListener() {} };
  const location = { protocol, hash: '', pathname: '/projects/sca-flashcards/', search: '' };
  const window = { matchMedia: () => media, addEventListener: (...args) => windowEvents.addEventListener(...args) };
  const context = vm.createContext({
    console, window, location,
    history: { replaceState(_state, _title, url) { location.hash = url.includes('#') ? url.slice(url.indexOf('#')) : ''; } },
    localStorage: {
      getItem(key) { if (failStorage) throw Error('Storage denied'); return storage.get(key) ?? null; },
      setItem(key, value) { if (failStorage) throw Error('Storage denied'); storage.set(key, value); }
    },
    document: {
      documentElement: rootElement, body, head,
      querySelector: selector => controls.get(selector) || null,
      querySelectorAll: selector => selector === '[data-query]' ? quickSearches : [],
      createElement: tag => new Element(tag), createDocumentFragment: () => new Element('fragment'),
      createTextNode: text => ({ textContent: text }),
      addEventListener: (...args) => documentEvents.addEventListener(...args)
    }
  });
  head.append = (...nodes) => {
    head.children.push(...nodes);
    for (const script of nodes) Promise.resolve().then(() => {
      try { vm.runInContext(read(script.src), context); script.onload(); }
      catch { script.onerror(); }
    });
  };
  for (const script of scripts) vm.runInContext(read(script), context, { filename: script });
  assert(window.SCA.app, 'Application must start with the actual HTML script order');
  return { window, context, storage, rootElement, controls, documentEvents, quickSearches, head,
    app: window.SCA.app, get: id => controls.get(id) };
}

async function main() {
  const harness = createHarness();
  const { app, window, storage, get } = harness;
  const { cards } = app.library;
  const config = window.SCA_CONFIG;
  assert.equal(JSON.stringify(config), JSON.stringify(JSON.parse(read('tools/config.json'))),
    'Generated browser configuration must match the single editable source');
  assert.equal(JSON.stringify(window.SCA_CATALOG), JSON.stringify(JSON.parse(read('tools/catalog.json'))));
  for (const match of html.matchAll(/<link\b[^>]*\bhref="([^"]+)"/g)) assert(fs.existsSync(path.join(root, match[1])));
  const css = read('assets/style.css');
  const cssVariables = new Set([...css.matchAll(/(--[a-zA-Z0-9-]+)\s*:/g)].map(match => match[1]));
  for (const match of css.matchAll(/var\((--[a-zA-Z0-9-]+)/g)) assert(cssVariables.has(match[1]), `Undefined theme variable: ${match[1]}`);
  const ids = values => Array.from(values, card => card.id);
  const search = value => { app.setQuery(value); return app.getResults(); };
  const checks = [];
  assert.equal(get('#projects-nav').hidden, false);
  assert.equal(createHarness({ protocol: 'file:' }).get('#projects-nav').hidden, true);
  assert.equal(cards.length, 624);
  assert.equal(new Set(ids(cards)).size, cards.length);
  assert.equal(app.getResults().length, 613);

  for (const query of ['heart failure', 'HF', 'failure', '"heart failure"']) {
    assert(search(query).some(card => card.title === 'Heart Failure'));
  }
  for (const query of ['bnp', 'probnp', 'NT-proBNP']) {
    assert(search(query).some(card => card.title === 'Suspected Heart Failure'));
  }
  const gfr = ids(search('gfr'));
  assert.deepEqual(ids(search('egfr')), gfr, 'eGFR and GFR must find the same cards');
  assert(gfr.length > 0);
  const searchEngine = window.SCA.createSearch(cards, config.search);
  for (const query of ['gfr', 'egfr']) {
    const compiled = searchEngine.compile(query);
    assert(compiled.matchesWord('eGFR'));
    assert(compiled.matchesWord('GFR'));
  }
  assert.deepEqual(JSON.parse(JSON.stringify(searchEngine.compile('bnp').ranges('NT-proBNP'))), [{ start: 6, end: 9 }]);
  assert.equal(searchEngine.compile('egfr').ranges('GFR and eGFR').length, 2);
  const aliasFixtures = window.SCA.createSearch([
    { id: 'pressure', title: 'Hypertension', section: '', text: '' },
    { id: 'body-only', title: 'DKA', section: '', text: 'SOB' }
  ], config.search);
  assert.equal(aliasFixtures.compile('5').score({ id: 'pressure' }), null,
    'Numeric fragments must not match internal alias IDs');
  assert.equal(aliasFixtures.compile('SOB').score({ id: 'body-only' }), config.search.bodyScore,
    'A different alias in the title must not earn a title bonus');
  checks.push({ text_search_and_bidirectional_egfr_gfr: true, gfr_results: gfr.length });

  for (const query of ['Arora', 'CanPassWillPass', '"Not for medical advice"', '"Source/Details"']) {
    assert.equal(search(query).length, 0);
  }
  assert(search('medical').length > 0);
  assert.equal(search('zzzzzznothing').length, 0);
  assert.equal(get('#empty').hidden, false);
  search('');
  app.setFilters({ section: 'Management' });
  assert(app.getResults().every(card => card.section === 'Management'));
  app.setFilters({ section: '', system: 'Cardiovascular' });
  assert(app.getResults().every(card => card.systems.includes('Cardiovascular')));
  app.clearFilters();
  app.setFilters({ includeContents: true });
  assert.equal(app.getResults().length, 624);
  app.setFilters({ includeContents: false, sort: 'title' });
  const sortedTitles = app.getResults().map(card => card.title);
  assert.deepEqual(sortedTitles, sortedTitles.slice().sort((a, b) => a.localeCompare(b, 'en', { numeric: true })));
  app.setFilters({ sort: 'relevance' });
  await get('#more').emit('click');
  assert.equal(get('#grid').children.length, config.display.pageSize * 2);
  checks.push({ filters_sort_pagination: true });

  const hf = cards.find(card => card.title === 'Heart Failure');
  const management = cards.find(card => card.title.includes('Heart Failure Management - Long term (a)'));
  const related = window.SCA.createRelated(cards, config.related);
  const recommendations = related(management);
  assert(recommendations.same.some(item => item.card.id === hf.id));
  assert(recommendations.other.some(item => item.card.title.includes('SOB')));
  assert(recommendations.other.some(item => item.card.section === 'Differentials'));
  checks.push({ cross_collection_recommendations: true });

  app.setQuery('bnp');
  const bnp = cards.find(card => card.title === 'Suspected Heart Failure');
  await app.viewer.open(bnp.id);
  assert.equal(get('#viewer').open, true);
  assert.equal(get('#original').href, bnp.image);
  assert.equal(get('#image-canvas').style.aspectRatio, '1050 / 1500');
  assert(get('#image-highlights').children.length > 0);
  const oldWidth = parseFloat(get('#image-wrap').style.width);
  await get('#zoom-in').emit('click');
  assert(parseFloat(get('#image-wrap').style.width) > oldWidth);
  await get('#fit').emit('click');
  assert.equal(get('#zoom-level').textContent, 'Fit');
  await get('#save').emit('click');
  assert(app.library.saved.has(bnp.id));
  app.viewer.close();
  assert.equal(get('#viewer').open, false);
  app.setFilters({ savedOnly: true });
  assert.deepEqual(ids(app.getResults()), [bnp.id]);
  const reloaded = createHarness({ storage });
  assert(reloaded.app.library.saved.has(bnp.id));
  assert.equal(reloaded.app.getResults().length, 613);
  const pending = new Map();
  const loadBoxes = app.library.loadBoxes;
  app.library.loadBoxes = id => new Promise(resolve => pending.set(id, resolve));
  const firstOpen = app.viewer.open(bnp.id);
  const secondOpen = app.viewer.open(hf.id);
  pending.get(hf.id)({ lines: [] });
  await secondOpen;
  pending.get(bnp.id)({ lines: [{ words: [{ text: 'BNP', x: 1, y: 1, w: 10, h: 10 }] }] });
  await firstOpen;
  assert.equal(app.viewer.current.id, hf.id);
  assert.equal(get('#image-highlights').children.length, 0, 'A stale OCR response must not overlay the next card');
  app.library.loadBoxes = loadBoxes;
  app.viewer.close();
  checks.push({ viewer_highlights_zoom_and_saved_persistence: true });

  assert.equal(harness.rootElement.dataset.theme, 'light');
  await get('#theme-toggle').emit('click');
  assert.equal(harness.rootElement.dataset.theme, 'dark');
  assert.equal(createHarness({ storage }).rootElement.dataset.theme, 'dark');
  assert.equal(createHarness({ systemDark: true }).rootElement.dataset.theme, 'dark');
  const legacy = createHarness({ storage: new Map([['sca-theme', 'dark']]) });
  assert.equal(legacy.rootElement.dataset.theme, 'dark');
  const denied = createHarness({ failStorage: true });
  await denied.get('#theme-toggle').emit('click');
  assert.equal(denied.rootElement.dataset.theme, 'dark');
  checks.push({ theme_system_default_legacy_and_denied_storage: true });

  for (const card of cards) {
    assert(card.image.startsWith('assets/images/'));
    if (!withoutImages) assert(fs.existsSync(path.join(root, card.image)), `Missing card image: ${card.image}`);
    assert(card.displayHeight < card.height);
    vm.runInContext(read(`assets/ocr/${card.id}.js`), harness.context);
    for (const line of window.SCA_OCR[card.id].lines) {
      assert(!/canpasswillpass|not for medical advice|arora medical education|source\s*\/\s*details/i.test(line.text));
      for (const word of line.words) assert(word.y + word.h <= card.displayHeight);
    }
  }
  const cleanSource = read('tools/ocr-source.jsonl');
  assert(!/CanPassWillPass|Not for medical advice|Arora Medical Education|Source\/Details/.test(cleanSource));
  checks.push({ clean_ocr_and_footer_crops: true, image_files_checked: !withoutImages });

  const baseline = JSON.parse(read('tools/tests/regression.json'));
  for (const test of baseline.cases) {
    const results = searchEngine.find(searchEngine.compile(test.query), {
      section: test.collection, system: '', savedOnly: false, includeContents: false, sort: 'relevance'
    }, new Set());
    assert.deepEqual(ids(results), test.ids, `Search regression: ${test.query} / ${test.collection}`);
  }
  for (const test of baseline.related) {
    const actual = related(app.library.get(test.id));
    assert.deepEqual(ids(actual.same.map(item => item.card)), test.same);
    assert.deepEqual(ids(actual.other.map(item => item.card)), test.other);
  }
  checks.push({ baseline_search_cases: baseline.cases.length, baseline_recommendations: baseline.related.length });
  console.log(JSON.stringify({ passed: true, cards: cards.length, scripts: scripts.length, checks }, null, 2));
}

main().catch(error => { console.error(error); process.exitCode = 1; });
