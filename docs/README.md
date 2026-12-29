# JSON formats

The app uses two kinds of JSON file. They are not interchangeable.

| File | Made by | Used for |
| ---- | ------- | -------- |
| [Question import](#question-import-format) | You | Adding questions with **Import Questions** |
| [Saved paper](#saved-paper-format) | **Save** | Keeping a whole paper in `saved-paper/` |

# Question import format

How to write a JSON file for **Import Questions**. **Download JSON template** in
the app gives the example below, using your section names.

## The file

```json
{
  "version": 1,
  "sections": [
    {
      "section": "History",
      "questions": [
        { "type": "sa", "question": "Why is the Neolithic Age called a revolution?" }
      ]
    }
  ]
}
```

| Field | Required | Meaning |
| --- | --- | --- |
| `version` | yes | Always `1`. Lets the format change later without breaking old files. |
| `section` | yes | A section name from General Instructions. Capitals are ignored. |
| `questions` | yes | Printed in the order given. |

## Fields every question can have

| Field | Required | Meaning |
| --- | --- | --- |
| `type` | yes | One of the types below. |
| `question` | yes, unless the type has a default | The question text. |
| `marks` | no | A number. If left out, the app uses the marks in General Instructions. |

Do not start an entry with a label such as `(a)`, `P :` or `(i)`. The app adds them.
(Inside a match option, such as `(i)-(c)`, you do type them.)

## Types

| `type` | Extra fields |
| --- | --- |
| `mcq-simple` | `options` |
| `mcq-sequence` | `tableHeaders`, `tableRows`, `options` |
| `mcq-statements` | `statements`, `options` |
| `mcq-reasoning` | `assertion`, `reason` |
| `mcq-match` | `pairs`, `options` |
| `mcq-correct-pair` | `pairs` |
| `mcq-image` | `options` |
| `vsa`, `sa`, `la` | `or` (optional) |
| `case` | `passageTitle` (optional), `passage`, `subQuestions` |
| `map` | `places`, `subQuestions` (at least one of the two) |

Notes:

- **Options per row:** MCQ types with options also accept `optionsPerRow`: `1` (default), `2` or `4`.
  With `2`, options read down each column: (a) and (b) on the left, (c) and (d) on the right.
- **Choice questions:** add `or` to a `vsa`, `sa` or `la` question. No separate type is needed.
- **Assertion and reasoning:** the instruction line and the four standard options are filled in for you.
- **Complete the table:** `tableHeaders` has three headings and `tableRows` has at least one row of three cells.
  Use `?` or an empty string for a blank box; options follow the table.
- **Match the following:** `a` is printed under Column A and `b` under Column B, row by row as written. Mix up column B yourself.
  `options` are the answer combinations, printed under an **Options** heading.
- **Identify correct pair:** each pair is a choice, numbered in a separate first column; there is no separate `options` list.
- **Case study:** total marks are the sum of the sub questions.
- **Map:** if it has `subQuestions`, total marks are their sum and `marks` is ignored.

## Examples

One of each type:

```json
{
  "version": 1,
  "sections": [
    {
      "section": "History",
      "questions": [
        {
          "type": "mcq-simple",
          "question": "Which age is also called the Old Stone Age?",
          "options": ["Palaeolithic", "Mesolithic", "Neolithic", "Chalcolithic"],
          "optionsPerRow": 2
        },
        {
          "type": "mcq-sequence",
          "question": "Identify the correct option to fill the empty boxes in the sequence below.",
          "tableHeaders": ["Ecosystem", "Primary Threat", "Conservation Measure"],
          "tableRows": [
            ["Coral Reef", "?", "Marine protected areas and reducing CO2 emissions"],
            ["Mangrove Forest", "Coastal development and deforestation", "?"]
          ],
          "options": [
            "Ocean warming and acidification; Reducing global CO2 emissions and restoring coral reefs",
            "Overfishing; Banning all marine fishing permanently",
            "Desertification; Afforestation of inland forests",
            "El Niño; Constructing coastal seawalls"
          ],
          "optionsPerRow": 1
        },
        {
          "type": "mcq-statements",
          "question": "Identify the facts about the town planning of the Harappan civilization.",
          "statements": [
            "The upper town was built on a raised ground.",
            "Most of the buildings were five or six storeyed.",
            "All the buildings were built of burnt bricks.",
            "The ruling class lived at lower town."
          ],
          "options": ["P and Q", "R and S", "P and R", "Q and S"],
          "optionsPerRow": 2
        },
        {
          "type": "mcq-reasoning",
          "assertion": "The Palaeolithic Age is called the Old Stone Age.",
          "reason": "Humans used polished stone tools during this period.",
          "optionsPerRow": 1
        },
        {
          "type": "mcq-match",
          "question": "Match the following values with their meanings and choose the correct option.",
          "pairs": [
            { "a": "Palaeolithic Age", "b": "Beginning of farming" },
            { "a": "Mesolithic Age", "b": "Use of microliths" },
            { "a": "Neolithic Age", "b": "Hunter-gatherers" },
            { "a": "Homo erectus", "b": "Use of fire" }
          ],
          "options": [
            "(i)-(c), (ii)-(b), (iii)-(a), (iv)-(d)",
            "(i)-(b), (ii)-(c), (iii)-(a), (iv)-(d)",
            "(i)-(c), (ii)-(a), (iii)-(b), (iv)-(d)",
            "(i)-(a), (ii)-(b), (iii)-(c), (iv)-(d)"
          ],
          "optionsPerRow": 2
        },
        {
          "type": "mcq-correct-pair",
          "question": "Which of the following pairs is CORRECTLY matched?",
          "pairs": [
            { "a": "Phytoplankton", "b": "Large marine mammals that migrate between polar and tropical waters" },
            { "a": "Mangroves", "b": "Salt-tolerant coastal forests that protect shorelines from erosion and provide nursery habitat for fish" }
          ]
        },
        {
          "type": "mcq-image",
          "question": "Identify the image and choose the correct option.",
          "options": ["Great Bath", "Granary", "Dockyard", "Citadel"],
          "optionsPerRow": 2
        },
        { "type": "vsa", "question": "What are microliths?" },
        {
          "type": "sa",
          "question": "Describe any three features of Harappan town planning.",
          "or": "Describe any three occupations of the Harappan people."
        },
        {
          "type": "la",
          "marks": 5,
          "question": "How did farming change the lives of early humans?"
        },
        {
          "type": "case",
          "passageTitle": "The Great Bath",
          "passage": "The Great Bath is one of the best known structures of Mohenjo-daro...",
          "subQuestions": [
            { "question": "Where is the Great Bath located?", "marks": 1 },
            { "question": "What was it made of?", "marks": 1 },
            { "question": "What does it tell us about the people?", "marks": 2 }
          ]
        },
        {
          "type": "map",
          "places": ["Lothal", "Kalibangan"],
          "subQuestions": [
            { "question": "Name the river near Kalibangan.", "marks": 1 },
            { "question": "Why was Lothal important for trade?", "marks": 1 }
          ]
        }
      ]
    }
  ]
}
```

## How importing behaves

1. **Add or replace, your choice.** **Add** (the default) puts imported questions after the
   ones already in each section. **Replace** moves the current questions to **Archive** first,
   only in sections the file has questions for. Other sections stay as they are.
2. **All or nothing.** If anything is wrong, import nothing and say what to fix, for example
   `History, question 3: "options" is missing`.
3. **Unknown section names are an error**, so that no question is silently dropped.
4. **Images are added in the app.** Picture and map questions import without their image,
   and you upload it on the question card. Image data would make the file very hard to edit.

Importing the same file twice with **Add** adds its questions twice.

# Saved paper format

**Save** writes this file to `saved-paper/class-<classId>/<exam folder>/`, named
like the paper's PDF. You do not need to write it by hand, and **Import
Questions** does not accept it.

This example is shortened to one section, one question type and one question.

```json
{
  "version": 1,
  "classId": "9",
  "paperId": "half-yearly",
  "examId": "half-yearly",
  "name": "Half Yearly",
  "examName": "Half-Yearly Examination (2026-27)",
  "savedAt": "2026-12-27T12:26:24.176Z",
  "content": {
    "letterhead": {
      "logo": "",
      "schoolName": "Sanskar Public School, Gr. Noida West",
      "examName": "Half-Yearly Examination (2026-27)",
      "subject": "Social Science",
      "subjectCode": "087",
      "set": "A",
      "timeAllowed": "3 hours",
      "maximumMarks": "80"
    },
    "instructions": {
      "totalQuestions": "38",
      "sections": [{ "id": "history", "name": "History" }],
      "marksPerSection": "20",
      "types": {
        "vsa": { "enabled": true, "marks": "2", "wordLimit": "40" }
      },
      "mapDetails": "",
      "internalChoice": true,
      "extraPoints": []
    },
    "questions": {
      "history": [
        {
          "id": "my1wq2ev-c2ufge",
          "kind": "vsa",
          "text": "Why is the Neolithic Age called a revolution?",
          "marks": "2",
          "archived": false,
          "statements": [],
          "options": [],
          "assertion": "",
          "reason": "",
          "pairs": [],
          "image": "",
          "alternative": "",
          "passage": "",
          "parts": [],
          "places": []
        }
      ]
    },
    "style": {
      "font": "calibri",
      "margins": { "top": 12.7, "right": 12.7, "bottom": 12.7, "left": 12.7 },
      "text": {
        "schoolName": { "size": 18, "bold": true, "italic": false, "underline": true }
      }
    },
    "fileName": ""
  }
}
```

## The paper

| Field | Meaning |
| ----- | ------- |
| `version` | Always `1`. |
| `classId` | The class: `"9"`, `"11"` or `"12"`. |
| `paperId` | Tells papers apart. A starting paper uses its exam's id; an added one gets a generated id. Do not give two papers the same one. |
| `examId` | `"unit-test"`, `"half-yearly"` or `"annual"`. |
| `name` | The paper's name in the list. |
| `examName` | What a new paper's letterhead calls the exam. The printed name is `content.letterhead.examName`. |
| `savedAt` | When it was saved, in UTC. |

The folder a file is in decides its class and exam, whatever `classId` and
`examId` say.

## `content`

| Field | Holds |
| ----- | ----- |
| `letterhead` | The heading of the paper. `logo` is an image as a data URL. |
| `instructions` | `sections` (id, name, and in a unit test `questionCount` and `marksEach`), `types` for each of `mcq`, `vsa`, `sa`, `la`, `cbq` and `map`, and what else the general instructions are written from. |
| `questions` | A list for each section id. |
| `style` | `font`, `margins` in millimetres, and `text` sizes in points with bold, italic and underline for each part of the paper. |
| `fileName` | The download name if renamed, otherwise empty. |

## A saved question

`text` is what the import format calls `question`.

| Field | Meaning |
| ----- | ------- |
| `id` | Unique within the paper. |
| `kind` | `mcq-simple`, `mcq-sequence`, `mcq-statements`, `mcq-reasoning`, `mcq-match`, `mcq-correct-pair`, `mcq-image`, `vsa`, `vsa-choice`, `sa`, `sa-choice`, `la`, `la-choice`, `case` or `map`. |
| `marks` | Text, such as `"2"`. A case study or a map with `parts` takes its marks from them. |
| `archived` | `true` keeps the question in **Archive** and off the paper. |
| `statements`, `options` | Lists of text, for MCQs. |
| `optionsPerRow` | Optional: `1`, `2` or `4`. |
| `assertion`, `reason` | For assertion and reasoning. |
| `pairs` | `{ "left", "right" }` rows to be matched. |
| `tableHeaders`, `tableRows` | Optional three-cell headings and rows for a complete-the-table MCQ. |
| `image` | A data URL. |
| `alternative` | The "OR" question. |
| `passageTitle` | Optional heading above a case study's passage. |
| `passage` | A case study's passage. |
| `parts` | Sub questions, as `{ "text", "marks" }`. |
| `places` | Places to mark on a map. |
