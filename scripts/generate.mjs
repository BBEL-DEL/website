import { writeFile } from 'node:fs/promises';
import { pages, documentFor } from '../src/site.mjs';
for (const key of Object.keys(pages)) await writeFile(`public/${key}.html`, documentFor(key));
console.log(`Generated ${Object.keys(pages).length} static pages.`);
