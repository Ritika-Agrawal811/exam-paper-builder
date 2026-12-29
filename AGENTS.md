<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

# Exam Paper Generator

A Next.js app for building school exam papers, run on the user's own computer. Read
[docs/PROJECT.md](docs/PROJECT.md) before changing anything: it covers the
features, paper formats, architecture and saved data.

## Hard rules

- **No database, backend APIs, authentication or AI integrations.** The only
  server code is `features/paper/files/actions.ts`, which reads and writes
  `saved-paper/`. Ask before adding a dependency.
- **Never lose saved work.** Teachers' papers are files in `saved-paper/`, and
  unsaved edits exist only in their browser.
  - Read old paper files too: new fields in them must be optional.
  - Do not rename or reshape a `localStorage` key or value without reading the old
    form too. New fields must be optional.
  - Changing a section id in a format hides the questions saved under it.
  - Deleting must ask first. Replacing questions archives them.
- **Preview, PDF and Word must agree.** PDF reuses the preview; Word is separate
  code in `features/paper/export/word/`. A change to how a paper looks needs both.
- **Do not invent school content.** Exam patterns, subjects, marks and wording
  come from the user or a paper they supply. If unknown, ask.

## Where code goes

| Change | Place |
| ------ | ----- |
| Data types, defaults, rules (no UI) | `features/paper/model/` |
| Forms | `features/paper/editor/` |
| Paper files on disk | `features/paper/files/` |
| How the paper looks | `features/paper/preview/` and `export/word/` |
| Landing page list of papers | `features/library/` |
| Control used by more than one feature | `components/ui/` |
| Classes and exams | `config/classes.ts` |

`model/` must not import from the other `features/paper/` folders.

## Code conventions

- TypeScript strict; import with `@/`; named exports, except where Next.js needs a
  default.
- Files are kebab-case, one main component each. Split a file when it takes on a
  second job.
- Styling is Tailwind. Use `foreground` and `background` for app chrome so dark
  mode works; the paper itself stays black on white.
- Paper sizes are in `cqw` so the page scales as a whole. A4 is 210mm, 595pt.
- Icons come from `lucide-react`.
- Controls need an accessible name, keyboard support and a visible focus state.
- Comments say why, briefly. Do not narrate the code.
- Text shown to users is plain and short.

## Patterns that are easy to get wrong

- **Saved state:** use `useSavedState` from `lib/saved-state.ts` to own a value and
  `useStoredText` to only read one. The fallback passed to `useSavedState` must be
  the same object on every render (a module constant, or held in `useState`).
- **Browser only:** `localStorage` does not exist during prerendering. Gate with
  `useIsBrowser()`.
- **Cache Components is on:** read `params` inside `<Suspense>`.
- **Ids:** use `createId()`; `crypto.randomUUID` fails over plain HTTP.

## Recipes

**Add a question type:** `model/questions.ts`, `editor/questions/question-fields.tsx`,
`preview/question-content.tsx`, `export/word/question.ts`,
`import/parse-import.ts`, `import/import-template.ts` and
[docs/README.md](docs/README.md). The template's examples mirror the ones in that
file; keep them identical.

**Add a paper format:** add it to `model/formats.ts`, then point a class at it in
`config/classes.ts`. A new layout also needs the preview, the Word export and
possibly its own instructions form.

**Add a class or exam:** `config/classes.ts`.

## Before you say it is done

```bash
npm run lint
npm run typecheck
npm run build
```

There are no automated tests, so also try the change in a browser.

- Use a separate browser profile and a copy of the project, so the user's saved
  papers are not touched.
- If the user's dev server is already running, use it or another port; do not stop it.
- For layout changes, check the preview, the PDF and the Word file. macOS Quick
  Look does not render Word tables faithfully, so say if you could not open the
  file in Word.

Keep [docs/PROJECT.md](docs/PROJECT.md) current when features, formats or saved
data change. Commit only when asked, with `type: summary` messages such as
`feat: add class 9th unit paper`.
