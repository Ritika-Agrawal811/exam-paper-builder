# Exam Paper Generator

Create, format and export exam papers effortlessly.

Built with Next.js (App Router), TypeScript (strict), Tailwind CSS and Lucide React.

## Getting started

```bash
npm install
npm run dev        # http://localhost:3000
```

## Scripts

| Command             | Purpose                  |
| ------------------- | ------------------------ |
| `npm run dev`       | Development server       |
| `npm run build`     | Production build         |
| `npm start`         | Serve the production build |
| `npm run lint`      | ESLint                   |
| `npm run typecheck` | Route types and `tsc`    |

## Structure

```
src/
  app/                 Routes, root layout, global styles
  components/
    layout/            Header and footer
    landing/           Landing page sections
    ui/                Generic reusable inputs and controls
  config/              App-wide constants (name, classes)
  lib/                 Browser storage and ids
  features/paper/      Everything about one exam paper
    model/             Data, defaults and rules; no UI
    workspace/         The class page: tabs and how the parts fit together
    editor/            Forms for letterhead, instructions, style and questions
    preview/           The paper as shown on screen and printed
    export/            Download menu, PDF printing and Word
    import/            Question import from JSON (see docs/README.md)
```

`model/` imports nothing from the other folders. The saved work of a paper is
held by `usePaper(storageKey, classNumeral)`, so each paper needs its own key.
Changing an existing key hides the work already saved under it.
