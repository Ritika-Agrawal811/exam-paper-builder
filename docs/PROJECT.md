# Project overview

Exam Paper Generator builds school question papers that follow a school's own patterns. It was made for Sanskar Public School, Gr. Noida West, and starts with class 9 Social Science.

## Scope

An app that runs on the teacher's own computer. These are deliberate limits, not gaps:

- No database
- No backend APIs. The one exception is a few server actions that read, write and delete the paper files in `saved-paper/`
- No authentication
- No AI integrations
- No dependencies that are not clearly needed

## What it does

**Landing page.** Tabs for classes 9 to 12, then "Unit Test" and "Main Exams", then a table of that class's papers. Papers can be added and deleted. Deleting asks first, then erases the paper's browser copy and its saved file.

**A paper** (`/class/[classId]/[paperId]`) has:

| Tab      | Purpose |
| -------- | ------- |
| Style    | Margins, font, and size, bold, italic, underline for each part |
| Sections | Letterhead, general instructions, and each section's questions |
| Preview  | The A4 paper. Clicking a part opens its editor, and a question's eye button shows it here |
| Archive  | Questions taken off the paper, to restore or delete |

Above the tabs is the file name used by downloads, which can be renamed. Beside them are **Import Questions** (JSON, add or replace), **Download** (Word or PDF) and **Save**, which writes the paper to a file. A line below says whether the file is up to date.

**Question types**: MCQ (simple, complete the table, statements, assertion and reasoning, match the following, identify correct pair, image), very short, short and long answers (with or without an "OR" choice), case study and map based.

Each type is chosen when the question is added and cannot be changed afterwards.
An identify-correct-pair question prints only its pairs.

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
    files/             Reading and writing saved-paper/
    editor/            Forms
    preview/           The paper on screen and in print
    export/            Download menu, PDF printing and Word
    import/            Question import from JSON
```

## Saved data

**Save** writes a paper to a JSON file in the project folder. The browser's
`localStorage` holds edits that have not been saved yet.

### Paper files

```
saved-paper/
  class-9/
    unit/          9th-class-unit-test.json
    half-yearly/   9th-class-half-yearly.json
    annual/        9th-class-annual-exam.json
```

Other classes get `class-<id>/` folders when first saved. The exam folder names
come from `folder` in `src/config/classes.ts`.

The file name is the PDF download name. Renaming a paper and saving moves its
file. Saving is refused if the name is already used by a different paper in the
same folder.

[README.md](README.md#saved-paper-format) has an example and every field.
A file holds `version` (1), `classId`, `paperId`, `examId`, `name`, `examName`,
`savedAt` and `content`: the letterhead, instructions, questions (including
archived ones), style and custom file name. Images are inside, as data URLs. A
save may be up to 25MB (`next.config.ts`).

### Which copy opens

- No unsaved edits in the browser: the file.
- Unsaved edits: the browser's copy. If the file has also changed (for example
  pulled with git), a warning offers **Use saved file**.
- No file yet: the browser's copy, or a new paper. Work from before files existed
  opens as it was, and needs **Save** once to get a file.

Papers that have a file are listed even in a browser that never added them.

### Browser keys

| Key | Holds |
| --- | ----- |
| `exam-paper:v1:papers:<classId>` | The class's list of added and deleted papers |
| `<paperKey>:letterhead` | School, exam, subject, set, time, marks, logo |
| `<paperKey>:instructions` | Sections and what the instructions are written from |
| `<paperKey>:questions` | Questions by section id, including archived ones |
| `<paperKey>:style` | Margins, font and text styles |
| `<paperKey>:file-name` | The download name, if renamed |
| `<paperKey>:synced` | Fingerprint of what the browser and file last agreed on |

`<paperKey>` is `exam-paper:v1:<classId>:<paperId>`. The one exception is the paper with id `half-yearly`, whose key is `exam-paper:v1:<classId>`, because it predates having several papers.

## Exports

- **PDF** uses the browser's print dialog. A full-size copy of the preview is
  mounted only while printing. The page margin is zero so the browser adds no header or footer, and a table repeats the paper's margins on every page.
- **Word** is built separately with `docx`, loaded only when asked for. It does not share rendering with the preview, so layout changes must be made in both.

## Known limitations

- A paper's name cannot be changed after it is added; only its file name can.
- "Reset to default" in Style restores the same style for every format.
- Picture and map images are not part of JSON import.
- Saving needs the app to run on a computer with a writable project folder. It will not work on serverless hosting.
- There is no sign-in: anyone who can reach the running app, including others on the same network, can read, write and delete the paper files.
- Unsaved edits stay in one browser.
- A deleted or renamed paper stays in the list of another browser that added it.
- There is no automated test suite.

