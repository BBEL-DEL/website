import { readFile, readdir, stat } from 'node:fs/promises';
import assert from 'node:assert/strict';
import path from 'node:path';

// Check generated pages offline; external manufacturer URLs need manual review.
const root = path.resolve('public');
const expectedPages = [
  'company.html', 'contact.html', 'index.html', 'partners-team.html',
  'phased-array-testing.html', 'privacy.html', 'robotic-reconditioning.html',
  'terms.html', 'usfd-testing.html'
].sort();

async function filesIn(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const groups = await Promise.all(entries.map(entry => {
    const file = path.join(directory, entry.name);
    return entry.isDirectory() ? filesIn(file) : [file];
  }));
  return groups.flat();
}
const files = await filesIn(root);
const htmlFiles = files.filter(file => file.endsWith('.html'));
assert.deepEqual(htmlFiles.map(file => path.relative(root, file)).sort(), expectedPages,
  'The draft must contain exactly the nine intended pages');
assert(!files.some(file => /(?:^|[/\\])qa[-_.]/i.test(path.relative(root, file))),
  'Remove temporary QA files from the published directory');

const pages = new Map(await Promise.all(htmlFiles.map(async file => {
  const html = await readFile(file, 'utf8');
  const ids = [...html.matchAll(/\bid\s*=\s*["']([^"']+)["']/gi)].map(match => match[1]);
  assert.equal(ids.length, new Set(ids).size, path.basename(file) + ': duplicate HTML IDs');
  return [file, { html, ids: new Set(ids) }];
})));
const decode = value => value.replace(/&amp;/g, '&').replace(/&#39;/g, "'").replace(/&quot;/g, '"');
const visibleText = html => decode(html.replace(/<[^>]*>/g, ' ')).replace(/\s+/g, ' ');
let localReferences = 0;
let anchorReferences = 0;

async function checkReference(ref, source) {
  ref = decode(ref.trim());
  if (!ref || /^(?:https?:|mailto:|tel:|data:|blob:|\/\/)/i.test(ref)) return;
  assert(!/^[a-z][\w+.-]*:/i.test(ref), 'Unexpected URL scheme in ' + source + ': ' + ref);
  const relativeSource = path.relative(root, source).split(path.sep).join('/');
  const url = new URL(ref, 'https://static.invalid/' + relativeSource);
  let destination = path.resolve(root, '.' + decodeURIComponent(url.pathname));
  assert(destination === root || destination.startsWith(root + path.sep),
    'Local URL escapes the site: ' + ref);
  if (url.pathname.endsWith('/')) destination = path.join(destination, 'index.html');
  let info;
  try { info = await stat(destination); }
  catch { assert.fail(path.basename(source) + ': missing local file for ' + ref); }
  assert(info.isFile(), path.basename(source) + ': URL is not a file: ' + ref);
  localReferences += 1;
  if (url.hash && destination.endsWith('.html')) {
    const id = decodeURIComponent(url.hash.slice(1));
    assert(pages.get(destination)?.ids.has(id),
      path.basename(source) + ': missing target fragment ' + ref);
    anchorReferences += 1;
  }
}

const titles = [];
for (const [file, { html, ids }] of pages) {
  const name = path.basename(file);
  assert.equal((html.match(/<h1\b/gi) || []).length, 1, name + ': exactly one h1 required');
  assert.equal((html.match(/<main\b/gi) || []).length, 1, name + ': exactly one main required');
  assert(/<html\b[^>]*\blang=["']en["']/i.test(html), name + ': declare the document language');
  const title = html.match(/<title>([^<]+)<\/title>/i)?.[1];
  assert(title?.trim(), name + ': missing page title');
  titles.push(title);
  assert(/<meta\b[^>]*name=["']robots["'][^>]*content=["']noindex,nofollow["']/i.test(html),
    name + ': retain draft noindex until public launch');
  for (const match of html.matchAll(/\b(?:aria-controls|aria-labelledby|aria-describedby|for)\s*=\s*["']([^"']+)["']/gi)) {
    for (const id of match[1].trim().split(/\s+/)) {
      assert(ids.has(id), name + ': broken accessible reference ' + id);
    }
  }
  for (const match of html.matchAll(/\b(?:src|href|poster)\s*=\s*["']([^"']+)["']/gi)) {
    await checkReference(match[1], file);
  }
  for (const match of html.matchAll(/<img\b[^>]*>/gi)) {
    assert(/\balt\s*=\s*["'][^"']*["']/i.test(match[0]), name + ': image missing alt attribute');
  }
  assert(!/(?:https?:\/\/)?(?:localhost|127\.0\.0\.1)(?::\d+)?/i.test(html),
    name + ': local development URL in published HTML');

  const copy = visibleText(html);
  assert(!/\bISO(?:\s+\d+(?::\d+)?)?\s+(?:certified|certification)|\bRDSO[\s-]+approved\b|\b100\s*%\s+(?:accurate|detection)|\bguaranteed\s+(?:results|detection|safety)\b/i.test(copy),
    name + ': review unsupported current approval or performance wording');
  assert(!/\b(?:Bankey Bihari(?: Engineers LLP)?|BBEL(?:LP)?)\s+(?:owns?\s+(?:the\s+|supplier\s+)?patents?|holds?\s+(?:the\s+|supplier\s+)?patents?|is\s+(?:the\s+|a\s+)?patent\s+(?:owner|holder))\b/i.test(copy),
    name + ': supplier patents must not be attributed to Bankey');
  const footer = html.match(/<footer\b[\s\S]*?<\/footer>/i)?.[0] || '';
  assert(!/Neelesh/i.test(footer),
    name + ': personal contact details leaked into footer');
  assert(/mailto:bankeybiharillp@gmail\.com/.test(footer) && /tel:\+911149872913/.test(footer),
    name + ': footer must use the company contact details');
  if (name !== 'partners-team.html') {
    assert(!/Neelesh/i.test(html),
      name + ': keep Neelesh on the team page only');
  }
  assert(!/(?:\+91[\s-]*)[6-9](?:[\s-]*\d){9}\b/.test(copy),
    name + ': mobile numbers were removed by request');
  for (const match of html.matchAll(/href=["']tel:([^"']+)["']/gi)) {
    assert(!/^(?:91)?[6-9]\d{9}$/.test(match[1].replace(/\D/g, '')),
      name + ': a mobile telephone link remains');
  }
  assert(!/bbel-partners\.webp/i.test(html), name + ': brochure portraits were removed by request');
}
assert.equal(titles.length, new Set(titles).size, 'Each page needs a distinct title');

for (const file of files.filter(file => file.endsWith('.css'))) {
  const css = await readFile(file, 'utf8');
  for (const match of css.matchAll(/url\(\s*["']?([^"')]+)["']?\s*\)/gi)) {
    if (!match[1].trim().startsWith('#')) await checkReference(match[1], file);
  }
}

const page = name => pages.get(path.join(root, name)).html;
const contact = page('contact.html');
assert(contact.includes('mailto:bankeybiharillp@gmail.com') && contact.includes('tel:+911149872913'),
  'Contact must use the company email and primary office telephone');
assert(/<fieldset\b[^>]*\bdisabled\b/i.test(contact) && /<noscript>[\s\S]*mailto:/i.test(contact),
  'The enquiry form needs a safe no-JavaScript email fallback');
assert(/Opens a draft in your email app/i.test(visibleText(contact)),
  'Explain that the enquiry creates an email draft');
const team = visibleText(page('partners-team.html'));
assert(/Neelesh Agrawal/.test(team) && /Arijeet Krishna Srivastava/.test(team),
  'Retain brochure team names in text-only profiles');
assert(!files.some(file => path.basename(file) === 'bbel-partners.webp'),
  'The removed brochure photograph must not be shipped');
assert(/patents[^.]*remain[^.]*respective rights holders/i.test(team) &&
  /authorised (?:technology )?representation/i.test(team),
  'Keep the supplier patent ownership distinction on the team page');
assert(/does not transfer ownership of supplier patents/i.test(visibleText(page('terms.html'))),
  'Terms must preserve the supplier IP distinction');
assert(/planned manufacturing capability/i.test(visibleText(page('company.html'))),
  'ERC manufacturing must remain clearly planned');
assert(/SUPPLIER REFERENCE/.test(page('usfd-testing.html')),
  'Xingtai catalogue models must remain reference equipment');
assert(/KALMAR[\s\S]*16\/64/.test(page('phased-array-testing.html')),
  'Retain the supplied KALMAR model identification');
assert(/^Disallow:\s*\/\s*$/m.test(await readFile(path.join(root, 'robots.txt'), 'utf8')),
  'Keep crawler indexing disabled for this review draft');

console.log('Passed: 9 pages; ' + localReferences + ' local links/assets; ' +
  anchorReferences + ' page fragments; unique IDs/titles/headings; accessible references; ' +
  'office contacts; text-only team profiles; supplier IP/claim safeguards; draft noindex.');
