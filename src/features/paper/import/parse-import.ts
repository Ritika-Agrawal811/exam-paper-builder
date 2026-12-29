import type { Instructions } from "@/features/paper/model/instructions";
import {
  createQuestion,
  optionsPerRowChoices,
  questionGroups,
  type Question,
  type QuestionKind,
  type QuestionTableRow,
  type QuestionsBySection,
} from "@/features/paper/model/questions";

// The format is described in docs/README.md.

export type ImportResult =
  | { errors: string[] }
  | { questions: QuestionsBySection; summary: { name: string; count: number }[] };

/** The fields each type accepts besides `type`, `question` and `marks`. */
const extraFields: Record<string, string[]> = {
  "mcq-simple": ["options", "optionsPerRow"],
  "mcq-sequence": ["tableHeaders", "tableRows", "options", "optionsPerRow"],
  "mcq-statements": ["statements", "options", "optionsPerRow"],
  "mcq-reasoning": ["assertion", "reason", "options", "optionsPerRow"],
  "mcq-match": ["pairs", "options", "optionsPerRow"],
  "mcq-correct-pair": ["pairs"],
  "mcq-image": ["options", "optionsPerRow"],
  vsa: ["or"],
  sa: ["or"],
  la: ["or"],
  case: ["passageTitle", "passage", "subQuestions"],
  map: ["places", "subQuestions"],
};

type JsonObject = Record<string, unknown>;

const isObject = (value: unknown): value is JsonObject =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/** Text or a number, trimmed. Empty when it is missing or something else. */
const toText = (value: unknown) =>
  typeof value === "string" || typeof value === "number"
    ? String(value).trim()
    : "";

/** Turns one entry of the file into a question, noting anything wrong with it. */
function readQuestion(
  entry: unknown,
  types: Instructions["types"],
  fail: (message: string) => void,
): Question | null {
  if (!isObject(entry)) {
    fail("must be an object in { }");
    return null;
  }

  const type = toText(entry.type);
  if (!Object.hasOwn(extraFields, type)) {
    fail(type ? `unknown type "${type}"` : `"type" is missing`);
    return null;
  }

  const allowed = ["type", "question", "marks", ...extraFields[type]];
  for (const field of Object.keys(entry)) {
    if (!allowed.includes(field)) fail(`"${field}" is not used by "${type}"`);
  }

  // A choice question is its own kind in the app.
  const kind = (entry.or === undefined ? type : `${type}-choice`) as QuestionKind;
  const marksType = questionGroups
    .flatMap((group) => [...group.kinds])
    .find(({ id }) => id === kind)!.type;
  const question = createQuestion(kind, types[marksType].marks || "1");

  const required = (value: unknown, field: string) => {
    const text = toText(value);
    if (!text) fail(`"${field}" is missing`);
    return text;
  };
  const list = <T>(field: string, read: (item: unknown) => T | null): T[] => {
    const value = entry[field];
    if (!Array.isArray(value) || value.length === 0) {
      fail(`"${field}" is missing or is not a list`);
      return [];
    }
    const items = value.map(read);
    if (items.includes(null)) fail(`"${field}" has an empty or invalid entry`);
    return items.filter((item): item is Awaited<T> => item !== null);
  };
  const textList = (field: string) =>
    list(field, (item) => toText(item) || null);
  const subQuestions = () =>
    list("subQuestions", (item) => {
      if (!isObject(item)) return null;
      const part = { text: toText(item.question), marks: toText(item.marks) };
      return part.text && Number(part.marks || NaN) >= 0 ? part : null;
    });
  const tableRow = (item: unknown): QuestionTableRow | null => {
    if (
      !Array.isArray(item) ||
      item.length !== 3 ||
      !item.every((cell) => typeof cell === "string")
    ) return null;
    return [item[0].trim(), item[1].trim(), item[2].trim()];
  };

  // Some types come with a default question, which the file may override.
  if (entry.question !== undefined || !question.text) {
    question.text = required(entry.question, "question");
  }

  if (entry.marks !== undefined) {
    const marks = Number(toText(entry.marks) || NaN);
    if (!(marks >= 0)) fail(`"marks" must be a number`);
    else question.marks = String(marks);
  }

  if (entry.or !== undefined) question.alternative = required(entry.or, "or");

  if (type.startsWith("mcq") && type !== "mcq-correct-pair") {
    // Assertion and reasoning has standard options unless the file gives others.
    if (type !== "mcq-reasoning" || entry.options !== undefined) {
      question.options = textList("options");
    }
  }
  if (entry.optionsPerRow !== undefined) {
    const perRow = Number(toText(entry.optionsPerRow));
    if (!optionsPerRowChoices.includes(perRow)) {
      fail(`"optionsPerRow" must be ${optionsPerRowChoices.join(", ")}`);
    } else question.optionsPerRow = perRow;
  }
  if (type === "mcq-statements") question.statements = textList("statements");
  if (type === "mcq-sequence") {
    const headers = tableRow(entry.tableHeaders);
    if (headers === null) fail(`"tableHeaders" must have three text entries`);
    else question.tableHeaders = headers;
    question.tableRows = list("tableRows", tableRow);
  }
  if (type === "mcq-reasoning") {
    question.assertion = required(entry.assertion, "assertion");
    question.reason = required(entry.reason, "reason");
  }
  if (type === "mcq-match" || type === "mcq-correct-pair") {
    question.pairs = list("pairs", (item) => {
      if (!isObject(item)) return null;
      const pair = { left: toText(item.a), right: toText(item.b) };
      return pair.left && pair.right ? pair : null;
    });
  }
  if (type === "case") {
    if (entry.passageTitle !== undefined) {
      question.passageTitle = toText(entry.passageTitle);
    }
    question.passage = required(entry.passage, "passage");
    question.parts = subQuestions();
  }
  if (type === "map") {
    // Either one is enough, and a question may have both.
    if (entry.places === undefined && entry.subQuestions === undefined) {
      fail(`needs "places" or "subQuestions"`);
    }
    question.places = entry.places === undefined ? [] : textList("places");
    if (entry.subQuestions !== undefined) question.parts = subQuestions();
  }

  return question;
}

/**
 * Reads a whole import file. Any problem rejects all of it, so that nothing is
 * imported partially.
 */
export function parseImport(
  json: string,
  sections: { id: string; name: string }[],
  types: Instructions["types"],
): ImportResult {
  let data: unknown;
  try {
    // Some Windows editors start files with an invisible byte order mark.
    data = JSON.parse(json.replace(/^\uFEFF/, ""));
  } catch (error) {
    // The parser's own words say where the file goes wrong.
    const reason = error instanceof Error ? ` ${error.message}` : "";
    return { errors: [`This is not a valid JSON file.${reason}`] };
  }

  if (isObject(data) && isObject(data.content) && data.paperId) {
    return {
      errors: [
        "This is a saved paper file, not a question import file. Use Download JSON template for the right format.",
      ],
    };
  }
  if (!isObject(data) || !Array.isArray(data.sections)) {
    return { errors: [`The file needs a "sections" list.`] };
  }
  if (data.version !== 1) return { errors: [`"version" must be 1.`] };

  const errors: string[] = [];
  const questions: QuestionsBySection = {};

  data.sections.forEach((group: unknown, index) => {
    if (!isObject(group) || !Array.isArray(group.questions)) {
      errors.push(`Section ${index + 1}: needs a "questions" list.`);
      return;
    }
    // The template lists every section, so empty ones are fine to skip.
    if (group.questions.length === 0) return;

    const name = toText(group.section);
    const section = sections.find(
      (item) => item.name.toLowerCase() === name.toLowerCase(),
    );
    if (!section) {
      errors.push(
        `Section "${name}" is not on this paper. Add it in General Instructions or fix the name.`,
      );
      return;
    }

    group.questions.forEach((entry: unknown, number) => {
      const question = readQuestion(entry, types, (message) =>
        errors.push(`${section.name}, question ${number + 1}: ${message}.`),
      );
      if (question) (questions[section.id] ??= []).push(question);
    });
  });

  if (errors.length > 0) return { errors };

  const summary = sections
    .filter(({ id }) => questions[id])
    .map(({ id, name }) => ({ name, count: questions[id].length }));
  if (summary.length === 0) return { errors: ["The file has no questions."] };

  return { questions, summary };
}
