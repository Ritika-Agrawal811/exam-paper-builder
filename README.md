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
    ui/                Generic reusable primitives
  config/              App-wide constants (name, description)
```
