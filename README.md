# Exam Paper Generator

Create, format and export exam papers effortlessly.

Pick a class, fill in a paper's letterhead, instructions and questions, check the
preview, and download it as a Word document or PDF. **Save** keeps each paper as a
JSON file in [saved-paper/](saved-paper/). There is no database or sign-in.

## Getting started

Needs Node.js 20.9 or newer.

```bash
npm install
npm run dev        # http://localhost:3000
```

## Scripts

| Command             | Purpose                    |
| ------------------- | -------------------------- |
| `npm run dev`       | Development server         |
| `npm run build`     | Production build           |
| `npm start`         | Serve the production build |
| `npm run lint`      | ESLint                     |
| `npm run typecheck` | Route types and `tsc`      |

## Built with

Next.js (App Router), React, TypeScript (strict), Tailwind CSS, Lucide icons and
[`docx`](https://www.npmjs.com/package/docx) for Word files.

## Documentation

- [docs/PROJECT.md](docs/PROJECT.md): what the app does and how it is put together
- [docs/README.md](docs/README.md): the JSON formats for importing questions and for saved papers
- [AGENTS.md](AGENTS.md): conventions for anyone, person or agent, changing the code

## Where your work is kept

Press **Save** to write a paper to `saved-paper/class-<number>/<exam>/`, named like
its PDF. Back up or move that folder to keep your papers.

Until you press Save, edits are only in the browser's `localStorage`: clearing
site data erases them.

Run the app on your own computer. Saving does not work on serverless hosting, and
anyone who can reach the running app can change the files.
