# Bankey Bihari Engineers LLP website

Nine-page static railway engineering website with responsive layouts, the original BBEL logo, fluid motion backgrounds and interactive engineering diagrams. Partner profiles are text-only and all telephone links are office landlines.

## Run and build

Requires Node.js 20 or later. No dependencies or environment variables are needed.

```sh
npm run dev
npm run check
npm run build
```

The build writes the production website to `dist/`.

## Edit the website

- `src/site.mjs`: page copy, metadata, shared navigation and footer.
- `public/styles.css`: responsive design.
- `public/app.js`: navigation, gallery, enquiry form and motion controls.
- `public/rail-scene.js`, `public/fluid-motion.js`, `public/technical-diagrams.js`: engineering visuals and interactions.
- `public/assets/`: bundled images and fonts; the Inter licence is included.
- `scripts/`: generation, development server, validation, build and offline preview.

Generated HTML in `public/` is overwritten by `npm run build` and `npm run check`; edit the source template instead.

## Vercel

This repository is `BBEL-DEL/website`. Its `main` branch is connected to the owner's Vercel project.

The included `vercel.json` sets the build command to `npm run build`, the output directory to `dist`, and the framework to Other. Keep the repository root as Vercel's root directory. No backend, database or environment variables are required.

Pages: Home, Company, Robotic reconditioning, USFD testing, Phased-array testing, Partners & team, Contact, Terms of use and Privacy.

## Enquiries and motion

The enquiry form prepares an email draft or copies its text. The visitor reviews and sends it through their email app. The website does not send email or store leads. Motion has a pause control and respects reduced-motion preferences. Technical diagrams are explanatory illustrations, not measured inspection data.

## Search indexing

The review-stage noindex tags and robots disallow remain enabled until the final domain and public launch are ready. To enable indexing, update the robots meta tag in `src/site.mjs`, `public/robots.txt`, and the matching assertions in `scripts/check.mjs`. Add canonical URLs and a sitemap for the final domain, then rebuild.

## Validation

`npm run check` checks JavaScript syntax, page links and fragments, bundled assets, unique IDs, headings, accessible references, office-only contact numbers and draft indexing settings.
