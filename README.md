# Bankey Bihari Engineers LLP website

A nine-page railway engineering website built from the supplied company presentations, KALMAR technical deck, company brochure and HTML draft, with manufacturer research for CTF SAURON, Xingtai Xianfeng and SPC Technovotum. Static HTML, CSS and JavaScript; no runtime dependencies, analytics, external font calls or backend service.

## Run and edit

Requires Node.js 20 or later. No package installation is necessary.

```sh
npm run dev
npm run check
npm run build
```

The development server prints its local URL. The build generates all nine pages and copies the publishable site to `dist/`.

Edit page copy, metadata, shared navigation and footer in `src/site.mjs`. HTML files in `public/` are generated and will be overwritten. Edit styling and browser behaviour directly in `public/styles.css`, `public/app.js` and the dedicated motion/diagram files.

| Page | Published file |
|---|---|
| Home | `index.html` |
| Company | `company.html` |
| Robotic reconditioning — CTF SAURON | `robotic-reconditioning.html` |
| USFD testing — Xingtai Xianfeng | `usfd-testing.html` |
| Phased-array testing — Technovotum | `phased-array-testing.html` |
| Partners & team | `partners-team.html` |
| Contact | `contact.html` |
| Terms of use | `terms.html` |
| Privacy notice | `privacy.html` |

## Design and interaction

The graphite, white and signal-red identity uses the original BBEL logo, framed from the supplied letterhead. The illustrative railway hero, flowing Canvas backgrounds and pointer-reactive buttons support the engineering theme. The homepage capability explorer and three service-page diagrams explain restoration stages, A/B-scan views and the rail head/web/base flange.

Motion has a pause control, reduced-motion handling and visibility-aware Canvas animation. The site includes responsive navigation, keyboard-operated capability tabs, a KALMAR equipment gallery and separate Terms/Privacy pages. Diagrams are concepts rather than measured inspection results. No audio is embedded.

Arijeet Krishna Srivastava and Neelesh Agrawal have text-only profiles. Their photographs and all mobile numbers were removed as requested. Contact and footer use company office landlines and `bankeybiharillp@gmail.com`.

## Enquiries

The form creates an email draft or copies the enquiry to the visitor's clipboard. It does not send email, submit to a server or store leads. The visitor reviews and sends through their email app. Without JavaScript, the form stays disabled and a direct email link remains available.

## Preview and publishing

This version is prepared for review before the requested GitHub repository is created and pushed. A standalone offline preview can be generated with `node scripts/preview.mjs`; it embeds the nine pages and assets for review and is separate from the production website.

All nine pages retain `noindex,nofollow` and `public/robots.txt` disallows crawling. These controls discourage indexing; they do not restrict access.

For GitHub and Vercel:

1. Place this project's contents at the repository root after preview review.
2. Transfer the repository to the friend's GitHub account when ready; the receiving owner must accept a personal-account transfer.
3. In the friend's Vercel account, import that GitHub repository. The included `vercel.json` sets `npm run build` and output `dist`. Use the Other framework preset. No environment variables are required.
4. Add or purchase the chosen domain through the intended Vercel account and associate it with the project. Check current plan suitability for a commercial company website.
5. For public launch, remove the robots meta tag in `src/site.mjs`, change `public/robots.txt` to `Allow: /`, update the draft-indexing assertions in `scripts/check.mjs`, and add the final canonical/share URLs and sitemap. Regenerate, validate and build.

Official references: [GitHub repository transfer](https://docs.github.com/en/repositories/creating-and-managing-repositories/transferring-a-repository), [Vercel Git import](https://vercel.com/docs/git), [Vercel build configuration](https://vercel.com/docs/builds/configure-a-build).

## Content and source decisions

Supplier model names describe reference equipment rather than Bankey-owned inventory. Uploaded KALMAR photographs remain labelled 16/64; current 32+ catalogue information is not substituted for that model. Supplier patents remain with their respective rights holders; Bankey's role is authorised representation. ERC manufacturing remains planned, and axle/wheel testing is attributed to the company profile with scope to be confirmed.

No current ISO or RDSO approval badge is asserted from the expired or historical documents. The Terms and Privacy pages describe this website and its enquiry workflow; they are draft website notices.

Source notes are in `docs/source-review.md`, `docs/brochure-review.md`, `docs/paut-research.md` and `docs/supplier-research.md`. Current asset handling is recorded in `docs/asset-provenance.md`.

## Validation

`npm run check` regenerates and validates all nine pages: JavaScript syntax, local assets, cross-page links and fragments (including query links), unique IDs/titles/headings, accessible references, office contacts, removed portraits/mobile numbers, supplier-IP wording and draft indexing controls. It rejects temporary QA pages. Browser checks and remaining limits are recorded in `docs/verification.md`.
