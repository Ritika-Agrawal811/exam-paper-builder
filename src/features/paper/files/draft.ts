import {
  fingerprint,
  type PaperContent,
  type PaperFile,
} from "@/features/paper/files/paper-file";

/** The browser keys of a paper's unsaved copy, by the part each holds. */
const draftKeys = {
  letterhead: "letterhead",
  instructions: "instructions",
  questions: "questions",
  style: "style",
  fileName: "file-name",
} as const;

/** Holds the fingerprint of what the browser and the file last agreed on. */
export const syncedKey = (storageKey: string) => `${storageKey}:synced`;

/** Every key a paper's browser copy is saved under. */
export const paperSavedKeys = (storageKey: string) => [
  ...Object.values(draftKeys).map((part) => `${storageKey}:${part}`),
  syncedKey(storageKey),
];

/**
 * Picks what a paper opens with. Unsaved edits in the browser win; otherwise
 * the file does.
 */
export function openDraft(
  storageKey: string,
  read: (key: string) => string | null,
  defaults: PaperContent,
  file: PaperFile | null,
) {
  let hasDraft = false;
  const part = <K extends keyof PaperContent>(name: K): PaperContent[K] => {
    const text = read(`${storageKey}:${draftKeys[name]}`);
    if (text === null) return defaults[name];
    hasDraft = true;
    try {
      return JSON.parse(text) as PaperContent[K];
    } catch {
      return defaults[name];
    }
  };
  const draft: PaperContent = {
    letterhead: part("letterhead"),
    instructions: part("instructions"),
    questions: part("questions"),
    style: part("style"),
    fileName: part("fileName"),
  };

  const synced = read(syncedKey(storageKey)) ?? "";
  if (!file) return { content: draft, synced: "", isOutOfStep: false };

  const saved = { ...defaults, ...file.content };
  const inFile = fingerprint(saved);
  const isUnedited =
    (!hasDraft && !synced) || [synced, inFile].includes(fingerprint(draft));

  return isUnedited
    ? { content: saved, synced: inFile, isOutOfStep: false }
    : // The file changed somewhere else while this browser had its own edits.
      { content: draft, synced, isOutOfStep: inFile !== synced };
}
