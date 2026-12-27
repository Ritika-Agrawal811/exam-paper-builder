# Exam Paper Generator

Create, format and export exam papers effortlessly.

Pick a class, fill in a paper's letterhead, instructions and questions, check the
preview, and download it as a Word document or PDF. Everything is saved in the
browser: there is no database, server API or sign-in.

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
- [docs/README.md](docs/README.md): the JSON format for importing questions
- [AGENTS.md](AGENTS.md): conventions for anyone, person or agent, changing the code

## Your work is stored in this browser

Papers live in the browser's `localStorage`. Clearing site data erases them, and
they do not follow you to another browser or computer.
