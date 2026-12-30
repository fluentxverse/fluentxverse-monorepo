# FluentXVerse Site

The FluentXVerse website helps English learners find a Filipino tutor, explore a sample conversation, and prepare for their first one-to-one lesson.

Production entry points: https://fluentxverse.com and https://www.fluentxverse.com

## Scope

- Lesson walkthrough, sample conversations, and common questions.
- Classroom technology, tutor-reviewed AI support, and company information.
- Links to student and tutor applications.
- Responsive layouts, locally served artwork, and search/social metadata.

## Architecture

SolidJS, Solid Router, TypeScript, and Vite. Cloudflare Workers serves static assets with single-page application routing. Sign-in and lesson booking happen in the student app.

All site source is under `fluentxverse-site/`:

- `src/data/site.ts`: product descriptions, portal links, and team content.
- `src/pages/`: public pages, including the lesson walkthrough and app guides.
- `src/styles/`: styling and responsive behavior.
- `public/assets/`: artwork and public assets.
- `docs/`: content references and image provenance notes.

The export also includes `shared/learningTerminology.ts` for terminology tests
and the repository authoring-history document linked from the changelog guide.
Standalone terminology checks cover the website and that helper. The monorepo
continues to run the full student/tutor/dashboard terminology check.

## Local Development

Use Node.js 22+, npm, and Bun. From the repository root:

```bash
npm run setup
npm run dev
npm run build
npm run preview
```

Use the development URL printed by Vite. No API credentials are required. Update approved product/team content in `src/data/site.ts`, and preserve asset attribution when replacing imagery.

## Deployment

The build produces `fluentxverse-site/dist/`. `wrangler.toml` declares the existing apex and `www` domains. CI builds source only; review domain ownership and routing before manual deployment. Do not use a catch-all asset rewrite that serves HTML for JavaScript or CSS requests.

Check the tutor directory link and the sample conversation controls after deploying.
