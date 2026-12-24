import { readFile, readdir, mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// A distributable, offline preview of every generated page. The real site
// remains ordinary HTML, CSS and JS; this viewer does not change source files.
const project = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const publicDir = path.join(project, 'public');
const destination = path.resolve(project, '../deliverables/Bankey-Bihari-Premium-Preview.html');
const pageNames = [
  'index.html', 'company.html', 'robotic-reconditioning.html', 'usfd-testing.html',
  'phased-array-testing.html', 'partners-team.html', 'contact.html', 'terms.html', 'privacy.html'
];
const mime = {
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.webp': 'image/webp', '.svg': 'image/svg+xml', '.ttf': 'font/ttf',
  '.woff': 'font/woff', '.woff2': 'font/woff2', '.gif': 'image/gif',
  '.ico': 'image/x-icon', '.txt': 'text/plain; charset=utf-8'
};
const bundle = { pages: {}, css: {}, js: {}, assets: {} };
for (const name of pageNames) bundle.pages[name] = await readFile(path.join(publicDir, name), 'utf8');
for (const entry of await readdir(publicDir, { withFileTypes: true })) {
  if (!entry.isFile()) continue;
  const extension = path.extname(entry.name);
  if (extension === '.css') bundle.css[entry.name] = await readFile(path.join(publicDir, entry.name), 'utf8');
  if (extension === '.js') bundle.js[entry.name] = await readFile(path.join(publicDir, entry.name), 'utf8');
}
async function addAsset(relative) {
  const absolute = path.join(publicDir, relative);
  const bytes = await readFile(absolute);
  bundle.assets[relative] = { mime: mime[path.extname(relative).toLowerCase()] || 'application/octet-stream', data: bytes.toString('base64') };
}
async function walk(relative) {
  for (const entry of await readdir(path.join(publicDir, relative), { withFileTypes: true })) {
    const key = path.posix.join(relative, entry.name);
    if (entry.isDirectory()) await walk(key);
    else if (entry.isFile()) await addAsset(key);
  }
}
await walk('assets');
await addAsset('favicon.svg');

const runtime = String.raw`
(() => {
  'use strict';
  const bundle = JSON.parse(document.getElementById('bbe-preview-data').textContent);
  const frame = document.getElementById('bbe-preview');
  const urls = {};
  const pages = Object.keys(bundle.pages);
  const root = 'https://bbe-preview.invalid/';
  let current = null;

  function asset(key) {
    key = key.replace(/^\.\//, '').replace(/^\//, '');
    if (urls[key]) return urls[key];
    const item = bundle.assets[key];
    if (!item) return key;
    const binary = atob(item.data);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
    urls[key] = URL.createObjectURL(new Blob([bytes], { type: item.mime }));
    return urls[key];
  }
  function parse(route) {
    let url;
    try { url = new URL(String(route || 'index.html').replace(/^#\/?/, ''), root); }
    catch { url = new URL('index.html', root); }
    const page = url.pathname.replace(/^\//, '') || 'index.html';
    if (!pages.includes(page)) return { page: 'index.html', search: '', anchor: '', route: 'index.html' };
    return { page, search: url.search, anchor: url.hash, route: page + url.search + url.hash };
  }
  function script(code) {
    return '<script>' + code.replace(/<\/script/gi, '<\\/script') + '<' + '/script>';
  }
  function bootstrap(route) {
    const config = JSON.stringify({ page: route.page, search: route.search, anchor: route.anchor, pages });
    return '(' + childBootstrap.toString() + ')(' + config + ');';
  }
  function childBootstrap(config) {
    window.BBELPreviewSearch = config.search;
    const base = 'https://bbe-preview.invalid/' + config.page + config.search;
    function scrollAnchor(anchor) {
      if (!anchor) { window.scrollTo(0, 0); return; }
      let id;
      try { id = decodeURIComponent(anchor.slice(1)); } catch { id = anchor.slice(1); }
      const target = document.getElementById(id);
      if (target) target.scrollIntoView({ behavior: 'auto', block: 'start' });
    }
    document.addEventListener('click', event => {
      if (event.button !== 0 || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
      const link = event.target.closest && event.target.closest('a[href]');
      if (!link || link.hasAttribute('download')) return;
      const href = link.getAttribute('href');
      if (!href || /^(mailto:|tel:|https?:|data:|blob:|javascript:)/i.test(href) || href.startsWith('//')) return;
      let url;
      try { url = new URL(href, base); } catch { return; }
      const page = url.pathname.replace(/^\//, '') || 'index.html';
      if (!config.pages.includes(page)) return;
      event.preventDefault();
      parent.postMessage({ type: 'bbe-preview-route', route: page + url.search + url.hash }, '*');
    }, true);
    window.addEventListener('message', event => {
      if (event.source === parent && event.data && event.data.type === 'bbe-preview-anchor') scrollAnchor(event.data.anchor || '');
    });
    window.addEventListener('DOMContentLoaded', () => {
      const service = new URLSearchParams(config.search).get('service');
      const select = document.getElementById('service');
      if (select && service && [...select.options].some(option => option.value === service)) select.value = service;
      requestAnimationFrame(() => requestAnimationFrame(() => scrollAnchor(config.anchor)));
    }, { once: true });
  }
  function render(route) {
    const samePage = current && current.page === route.page && current.search === route.search;
    if (samePage) {
      current = route;
      frame.contentWindow.postMessage({ type: 'bbe-preview-anchor', anchor: route.anchor }, '*');
      return;
    }
    current = route;
    let html = bundle.pages[route.page];
    const scripts = [];
    html = html.replace(/<link\b[^>]*rel=["']preload["'][^>]*>/gi, '');
    html = html.replace(/<link\b[^>]*rel=["']stylesheet["'][^>]*href=["']([^"']+)["'][^>]*>/gi, (tag, key) => {
      const raw = bundle.css[key];
      if (raw === undefined) throw new Error('Missing embedded stylesheet: ' + key);
      const css = raw.replace(/url\(\s*(["']?)([^"')]+)\1\s*\)/gi, (match, quote, source) => {
        if (/^(data:|https?:|blob:|#)/i.test(source)) return match;
        return 'url("' + asset(source) + '")';
      });
      return '<style>' + css.replace(/<\/style/gi, '<\\/style') + '</style>';
    });
    html = html.replace(/<script\b[^>]*src=["']([^"']+)["'][^>]*>\s*<\/script>/gi, (tag, key) => {
      if (bundle.js[key] === undefined) throw new Error('Missing embedded script: ' + key);
      scripts.push(bundle.js[key]);
      return '';
    });
    html = html.replace(/\b(src|href|poster)=(["'])([^"']+)\2/gi, (tag, attribute, quote, value) => {
      const key = value.replace(/^\.\//, '').replace(/^\//, '');
      return bundle.assets[key] ? attribute + '=' + quote + asset(key) + quote : tag;
    });
    const init = script(bootstrap(route));
    const source = scripts.map(script).join('\n');
    html = html.replace(/<\/body>/i, () => init + source + '</body>');
    const titleMatch = html.match(/<title>([^<]+)<\/title>/i);
    if (titleMatch) document.title = titleMatch[1] + ' — Preview';
    frame.setAttribute('title', titleMatch ? titleMatch[1] : 'Bankey Bihari Engineers LLP website preview');
    frame.srcdoc = html;
  }
  window.addEventListener('message', event => {
    if (event.source !== frame.contentWindow || !event.data || event.data.type !== 'bbe-preview-route') return;
    const route = parse(event.data.route);
    if (location.hash === '#/' + route.route) render(route);
    else location.hash = '/' + route.route;
  });
  window.addEventListener('hashchange', () => render(parse(location.hash)));
  render(parse(location.hash));
  window.addEventListener('beforeunload', () => Object.values(urls).forEach(url => URL.revokeObjectURL(url)), { once: true });
})();
`;

// String.raw keeps runtime regexes readable; remove one escaping layer added
// for the enclosing source template, without touching normal JS strings.
const executable = runtime.replace(/\\\\/g, '\\');
const payload = JSON.stringify(bundle).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
const output = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><meta name="description" content="Offline multi-page preview of Bankey Bihari Engineers LLP's railway engineering website."><title>Bankey Bihari Engineers LLP — Website preview</title><style>html,body{margin:0;width:100%;height:100%;overflow:hidden;background:#10191d}#bbe-preview{display:block;width:100%;height:100%;height:100dvh;border:0;background:#10191d}noscript{display:block;color:#fff;font:16px/1.6 sans-serif;padding:40px}</style></head><body><iframe id="bbe-preview" title="Bankey Bihari Engineers LLP website preview" allow="clipboard-write"></iframe><noscript>This interactive preview requires JavaScript. The source package contains all nine HTML pages for ordinary hosting.</noscript><script type="application/json" id="bbe-preview-data">${payload}</script><script>${executable}</script></body></html>`;
await mkdir(path.dirname(destination), { recursive: true });
await writeFile(destination, output, 'utf8');
console.log(`Offline preview: ${destination}`);
console.log(`Embedded ${pageNames.length} pages, ${Object.keys(bundle.css).length} stylesheets, ${Object.keys(bundle.js).length} scripts and ${Object.keys(bundle.assets).length} assets once; ${Buffer.byteLength(output).toLocaleString()} bytes.`);
