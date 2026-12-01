'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname, '..');
const apps = path.join(root, 'public_html/projects');
const read = name => fs.readFileSync(path.join(root, name), 'utf8');
const hrefs = html => [...html.matchAll(/\bhref=["']([^"']+)["']/g)].map(match => match[1]);
const origin = 'https://abhinavkr.com';

function projectUrl(value, base) {
    const url = new URL(value, base);
    return url.origin === origin && url.pathname.startsWith('/projects/') ? url : null;
}

function localPage(url) {
    const filename = path.resolve(apps, decodeURIComponent(url.pathname.slice('/projects/'.length)));
    assert(filename === apps || filename.startsWith(apps + path.sep), 'Project path escapes apps');
    assert(fs.existsSync(filename), `Missing project: ${url.pathname}`);
    if (fs.statSync(filename).isDirectory()) {
        const index = ['index.php', 'index.html', 'index.htm'].find(name => fs.existsSync(path.join(filename, name)));
        assert(index, `Missing index: ${url.pathname}`);
        return path.join(filename, index);
    }
    return filename;
}

const indexed = hrefs(read('public_html/projects/index.html')).map(href => projectUrl(href, origin + '/projects/')).filter(Boolean);
const home = hrefs(read('public_html/homepage/index.htm')).map(href => projectUrl(href, origin + '/')).filter(Boolean);
const indexedApps = new Set(indexed.map(url => url.pathname.split('/')[2]));
for (const url of [...indexed, ...home]) {
    const filename = localPage(url);
    const app = url.pathname.split('/')[2];
    if (app) assert(indexedApps.has(app), `Homepage project missing from Projects list: ${app}`);
    if (!/\.html?$/.test(filename)) continue;
    const html = fs.readFileSync(filename, 'utf8');
    for (const match of html.matchAll(/<(?:script|link|img)\b[^>]*\b(?:src|href)=["']([^"']+)["']/g)) {
        const asset = projectUrl(match[1], url.href);
        if (asset) localPage(asset);
    }
}

const datasets = {};
for (const source of ['nhs', 'pcds']) {
    const filename = `url_list/${source}_conditions.json`;
    const data = JSON.parse(read('public_html/projects/gpleaflets/' + filename));
    assert(data.length > 0);
    for (const item of data) {
        assert.equal(typeof item.name, 'string');
        const url = new URL(item.url);
        assert.equal(url.protocol, 'https:');
        assert(['www.nhs.uk', 'www.pcds.org.uk'].includes(url.hostname));
    }
    datasets[filename] = data;
}

class Element {
    constructor() {
        this.children = []; this.handlers = {}; this.style = {}; this.value = ''; this.hidden = true;
        const classes = new Set();
        this.classList = { add: name => classes.add(name), contains: name => classes.has(name),
            toggle: name => classes.has(name) ? classes.delete(name) : classes.add(name) };
    }
    set innerHTML(value) { this.children = []; }
    appendChild(child) { this.children.push(child); }
    addEventListener(type, handler) { (this.handlers[type] ||= []).push(handler); }
    async emit(type, event = {}) { for (const handler of this.handlers[type] || []) await handler(event); }
    focus() { this.focused = true; }
}

async function checkLeaflets(query, filename, fail = false) {
    const elements = new Map();
    const element = id => { if (!elements.has(id)) elements.set(id, new Element()); return elements.get(id); };
    const copied = [];
    const context = vm.createContext({
        document: { getElementById: element, createElement: () => new Element() },
        window: { location: { search: query }, innerWidth: 400 }, URLSearchParams,
        console: { log() {}, warn() {}, error() {} },
        fetch: async name => ({ ok: !fail, json: async () => datasets[name] }),
        navigator: { clipboard: { writeText: async text => copied.push(text) } },
        alert: message => { throw new Error(message); }, setTimeout: fn => fn(),
    });
    vm.runInContext(read('public_html/projects/gpleaflets/app/script.js'), context);
    await new Promise(setImmediate);
    if (fail) {
        assert.match(element('status').textContent, /could not be loaded/);
        return;
    }
    const data = datasets[filename];
    assert.equal(element('links').children.length, data.length);
    element('search').value = data[0].name.toUpperCase();
    await element('search').emit('input', { target: element('search') });
    assert.equal(element('links').children.length, data.filter(item => item.name.toLowerCase().includes(data[0].name.toLowerCase())).length);
    await element('clearSearch').emit('click');
    assert.equal(element('links').children.length, data.length);
    const anchor = element('links').children[0].children[0];
    anchor.onclick({ preventDefault() {} });
    assert(element('openPage').href.startsWith(data[0].url));
    assert.equal(element('openPage').hidden, false);
    await element('copyUrl').emit('click');
    assert.equal(copied[0], element('openPage').href);
    if (filename.includes('pcds')) assert.equal(element('viewer').src, data[0].url);
    else { assert.equal(anchor.target, '_blank'); assert(!anchor.title.includes('undefined')); }
    element('search').value = 'zzzz-no-such-condition';
    await element('search').emit('input', { target: element('search') });
    assert.equal(element('status').textContent, 'No matching conditions.');
    await element('sidebarToggle').emit('click');
    assert(element('sidebar').classList.contains('closed'));
}

(async () => {
    await checkLeaflets('', 'url_list/pcds_conditions.json');
    await checkLeaflets('?s=1', 'url_list/nhs_conditions.json');
    await checkLeaflets('?s=2', 'url_list/pcds_conditions.json');
    await checkLeaflets('?s=1', 'url_list/nhs_conditions.json', true);
    console.log(`Verified ${indexed.length} project entry points, homepage project links, and GP Leaflets search, clearing, selection, copying, and load errors.`);
})().catch(error => { console.error(error); process.exitCode = 1; });
