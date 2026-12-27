# Project overview

Exam Paper Generator builds school question papers that follow a school's own patterns. It was made for Sanskar Public School, Gr. Noida West, and starts with class 9 Social Science.

## Scope

A front-end only app. These are deliberate limits, not gaps :

- No database
- No backend APIs
- No authentication
- No AI integrations
- No dependencies that are not clearly needed

## What it does

**Landing page.** Tabs for classes 9 to 12, then "Unit Test" and "Main Exams", then a table of that class's papers. Papers can be added and deleted. Deleting asks first and erases the paper's saved work.

**A paper** (`/class/[classId]/[paperId]`) has:

| Tab      | Purpose |
| -------- | ------- |
| Style    | Margins, font, and size, bold, italic, underline for each part |
| Sections | Letterhead, general instructions, and each section's questions |
| Preview  | The A4 paper. Clicking a part opens its editor |
| Archive  | Questions taken off the paper, to restore or delete |

Above the tabs is the file name used by downloads, which can be renamed. Beside them are **Import Questions** (JSON, add or replace) and **Download** (Word or PDF).

**Question types**: MCQ (simple, statements, assertion and reasoning, match the following, image), very short, short and long answers (with or without an "OR" choice), case study and map based.

## Classes and exams

Defined in `src/config/classes.ts`.

| Class | Exams | Unit test pattern |
| ----- | ----- | ----------------- |
| 9     | Unit Test, Half Yearly, Annual | `periodic-test` |
| 10    | Not decided yet, shows "Coming soon" | |
| 11    | Unit Test, Half Yearly, Annual | `main` |
| 12    | Unit Test, Half Yearly, Annual | `main` |

Half yearly and annual exams share one pattern.

## Paper formats

Defined in `src/features/paper/model/formats.ts`. A format gives a new paper its letterhead, instructions and starting questions, and picks a layout.

| Format          | Layout      | Shape |
| --------------- | ----------- | ----- |
| `main`          | `table`     | Sections by subject (History, Geography, Political Science, Economics) in one table with S.NO and MARKS. 3 hours, 80 marks |
| `periodic-test` | `sectioned` | Sections A to E by question type, each headed like "(1 x 6 = 6)", no table. 1 hour, 20 marks |

In a `sectioned` paper, question numbers and section marks in the instructions come from each section's planned count and marks. Once a section has questions, they are counted instead.

## How it fits together

```
config/classes ──> features/library ──> the list of papers
                        │
                        ▼  storage key + format
                  features/paper/workspace
                        │
                        ▼
                  model/use-paper ──> PaperData ──┬─> preview  (also used for PDF)
                        ▲                         └─> export/word
                        │
                  editor/ and import/
```

```
src/
  app/                 Routes, root layout, global styles
  components/          Header, footer, landing hero and generic UI
  config/              App name; classes and exams
  lib/                 Browser storage and ids
  features/library/    The landing page's list of papers
  features/paper/
    model/             Data, defaults and rules; no UI
    workspace/         The paper page: tabs and how the parts connect
    editor/            Forms
    preview/           The paper on screen and in print
    export/            Download menu, PDF printing and Word
    import/            Question import from JSON
```

## Saved data

All in `localStorage`. A key is only written once the value differs from its
default.

| Key | Holds |
| --- | ----- |
| `exam-paper:v1:papers:<classId>` | The class's list of papers |
| `<paperKey>:letterhead` | School, exam, subject, set, time, marks, logo |
| `<paperKey>:instructions` | Sections and what the instructions are written from |
| `<paperKey>:questions` | Questions by section id, including archived ones |
| `<paperKey>:style` | Margins, font and text styles |
| `<paperKey>:file-name` | The download name, if renamed |

`<paperKey>` is `exam-paper:v1:<classId>:<paperId>`. The one exception is the paper with id `half-yearly`, whose key is `exam-paper:v1:<classId>`, because it predates having several papers.

Images are stored as data URLs, so large ones can fill the browser's quota. The app shows a warning when a save fails.

## Exports

- **PDF** uses the browser's print dialog. A full-size copy of the preview is
  mounted only while printing. The page margin is zero so the browser adds no header or footer, and a table repeats the paper's margins on every page.
- **Word** is built separately with `docx`, loaded only when asked for. It does not share rendering with the preview, so layout changes must be made in both.

## Known limitations

- A paper's name cannot be changed after it is added; only its file name can.
- "Reset to default" in Style restores the same style for every format.
- Picture and map images are not part of JSON import.
- There is no backup or transfer of saved work between browsers.
- There is no automated test suite.

