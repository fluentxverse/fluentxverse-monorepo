# FluentXVerse Site

Public website for one-to-one English lessons with Filipino tutors, built with SolidJS, Solid Router, TypeScript, and Vite.

## Development

From the monorepo root:

```bash
bun install
bun run dev:site
```

The default URL is http://localhost:3000. Vite automatically selects another port if it is occupied.

From this directory:

```bash
bun run dev
bun run build
bun run preview
```

`build` checks TypeScript and writes the static site to `dist/`. Cloudflare Workers static assets serve the build and use `not_found_handling = "single-page-application"` for page routes. Do not add a catch-all rewrite to `public/_redirects`: that also rewrites existing JavaScript and images.

## Content

- `src/data/changelogEntries.json`: public release history at `/changelog`, with permanent update IDs, student/tutor/backend filters, search, and a generated `/changelog.json` feed. See `docs/changelog.md` for publishing rules. Build-time tests reject duplicate IDs and malformed records.
- `src/data/site.ts`: project descriptions, portal URLs, contact address, founder details, and team members in display order. Each entry includes a name, role, biography, portrait, and optional portrait position and LinkedIn URL.
- `src/pages/HomePage.tsx`: home page content.
- `src/pages/EslTutorAppPage.tsx`: public partner/funder platform guide at `/esl-tutor-app`, adapted from the dashboard guide without importing dashboard code or calling protected APIs. Content and source mapping are in `docs/platform-overview-content.md`.
- `src/pages/EslStudentAppPage.tsx`: original learner-focused guide at `/esl-student-app`, sourced from the student interface. Both guides use the shared `PublicAppGuide` reader. See `docs/student-overview-content.md` for source coverage and claim boundaries.
- `src/pages/TechnologyPage.tsx`: classroom tools, scheduling, and language support.
- `src/pages/AiPage.tsx`: AI uses, instructional approach, and limitations.
- `src/pages/HowItWorksPage.tsx`: lesson walkthrough, sample conversations, and FAQs.
- `src/pages/AboutPage.tsx`: company story and principles.
- `src/styles/main.css`: shared styles and responsive layout.
- `public/assets/img/`: locally served imagery. Team portraits are stored in `team/`.

The office image is illustrative and originates from Unsplash: `photo-1497366754035-f200968a6e72`. The ESL cards use learning scenes generated with the built-in image generation tool and encoded as WebP for the site. The current assets are listed in `docs/image-prompts.md`.

The technology, AI, and lesson walkthrough pages load on demand. `tests/browser/technology.cjs` covers responsive layouts, navigation, sample conversations, images, metadata, redirects, and FAQs.

## Deployment

```bash
bun run deploy
```

This builds the site and deploys Worker `fluentxverse-site`, with custom domains
`fluentxverse.com` and `www.fluentxverse.com`. The preview host is
`fluentxverse-site.paulanthonyarriola.workers.dev`. No application secrets are
needed: the site is static and links to the separately deployed student/tutor apps.
The old `src/worker.js` KV handler is no longer a deployment entry point.
No deployment is required for local development.

Production launch on 2026-10-09 passed public DNS/HTTPS and desktop/mobile browser
checks on both domains, including About-page refresh, image decoding and links
to the `.com` student/tutor apps. Run the published-site smoke check from the
monorepo root with `node tests/browser/marketingSiteHosting.cjs`. Set
`PLAYWRIGHT_MODULE` if Playwright is installed outside the repository.
