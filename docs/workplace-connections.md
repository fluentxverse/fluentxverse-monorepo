# Workplace Connections

Workplace Connections is the professional small-talk category at
`/workplace-connections`, reached through Lesson Maker. The initial collection
contains 12 High Beginner and 12 Intermediate drafts. Each level covers Meeting
People, Everyday Connections, Hosting and Visiting, and Social Moments.

The agreed headings and section times are Workplace Moment (2 minutes),
Conversation Targets (2), Keep the Conversation Going (18), and Tutor Feedback
(3). Each lesson specifies the setting, student role, tutor role, three observable
targets, ten original tutor openings, and two possible follow-ups per opening.
Tutors follow the exchange naturally and choose prompts as useful. Corrections
are deferred to feedback unless communication breaks down.

Intermediate lessons use their own targets and prompts to practise clarification,
tactful responses, conversational boundaries, and independent follow-ups.
Student details can be invented. Speakers and portraits are fictional.

Feedback uses the four agreed categories of vocabulary, grammar, pronunciation,
and response relevance. The tutor gives feedback directly to the student using
examples from the conversation and refers back to the targets.

## Storage and editing

- Course ID is `workplace-connections`.
- Authored sources are in `fluentxverse-server/content/workplace-connections/`.
- `shared/workplaceConnections.ts` defines the versioned document contract.
- Each Memgraph `LessonMaterial` stores a `connectionsData` document.
- Internal levels 1 and 2 represent High Beginner and Intermediate. Each level
  occupies chapter 1 slots 1–10 and chapter 2 slots 1–2. The document's number
  preserves the visible sequence 1–12.
- The reader supports tutor/student views, light/dark appearance, and small
  circular portraits. Structured editing uses the existing authenticated lesson
  header endpoint and rejects stale saves using `expectedUpdatedAt`.
- The guarded import creates missing materials and preserves existing records.
  It checks the course snapshot within its transaction and reads new records back.

## Verification

```sh
bun test ./fluentxverse-server/tests/workplaceConnections.test.ts
npm --prefix fluentxverse-dashboard run typecheck
ADMIN_TEST_URL=http://127.0.0.1:5175 node fluentxverse-dashboard/tests/browser/workplaceConnections.cjs
```

`bun scripts/apply-workplace-connections.ts` prints a dry-run and its expected
digest. A write uses that exact digest with `--expected` and `--write`.
Release records are under `output/release/workplace-connections-20261127/`.
