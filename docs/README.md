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
| `mcq-statements` | `statements`, `options` |
| `mcq-reasoning` | `assertion`, `reason` |
| `mcq-match` | `pairs`, `options` |
| `mcq-image` | `options` |
| `vsa`, `sa`, `la` | `or` (optional) |
| `case` | `passage`, `subQuestions` |
| `map` | `places`, `subQuestions` (at least one of the two) |

Notes:

- **Options per row:** every `mcq` type also accepts `optionsPerRow`: `1` (default), `2` or `4`.
  With `2`, options read down each column: (a) and (b) on the left, (c) and (d) on the right.
- **Choice questions:** add `or` to a `vsa`, `sa` or `la` question. No separate type is needed.
- **Assertion and reasoning:** the instruction line and the four standard options are filled in for you.
- **Match the following:** `a` is printed under Column A and `b` under Column B, row by row as written. Mix up column B yourself.
  `options` are the answer combinations, printed under an **Options** heading.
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
