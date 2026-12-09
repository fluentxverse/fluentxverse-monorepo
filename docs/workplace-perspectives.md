# Workplace Perspectives

Workplace Perspectives is the opinion-based material category at
`/workplace-perspectives`, reached through Lesson Maker. Its course ID is
`workplace-perspectives`. The initial collection contains 12 High Beginner and
12 Intermediate drafts, authored directly in the coding conversation.

The student material uses Goal, Words at Work, Build Your Opinion, Two
Perspectives, Share Your View, and Tutor Feedback. The section allocations total
25 minutes. Pronunciation guides use simple American English respelling and
capital letters for stress. Small circular pictures identify fictional speakers.
Feedback covers vocabulary, grammar, pronunciation, and response relevance.

The library supports level selection and title search. Each lesson opens in a
reader with tutor/student views and light/dark appearance. Edit content opens
structured fields. Saving uses the existing admin-authenticated lesson header API
and checks the lesson's previous `updatedAt` value to reject stale edits.

## Source and storage

- Authored source is in `fluentxverse-server/content/workplace-perspectives/`.
- The shared document contract is `shared/workplacePerspectives.ts`.
- Each Memgraph `LessonMaterial` stores a versioned `perspectivesData` document.
- Internal levels 1 and 2 represent High Beginner and Intermediate. Each level
  occupies chapter 1 slots 1–10 and chapter 2 slots 1–2. The document's `number`
  retains the visible lesson sequence 1–12.
- The import creates missing lessons and preserves existing records. It checks
  the course snapshot within its transaction and reads every new record back.
- Future content edits should preserve saved lesson IDs, publication state,
  portraits, feedback, and learner records.

## Checks and preview

```sh
bun test ./fluentxverse-server/tests/workplacePerspectives.test.ts
npm --prefix fluentxverse-dashboard run typecheck
ADMIN_TEST_URL=http://127.0.0.1:5175 node fluentxverse-dashboard/tests/browser/workplacePerspectives.cjs
node scripts/build-workplace-perspectives.mjs
```

The preview compiler writes `output/workplace-perspectives/index.html`.
It compiles authored content offline. The guarded import is
`bun scripts/apply-workplace-perspectives.ts`. A write requires the exact
`--expected` digest printed by that dry-run together with `--write`.

The dashboard and API release record is under
`output/release/workplace-perspectives-20261127/`. The deployment overlays the
running API image and verifies the dashboard baseline before applying this
category.
