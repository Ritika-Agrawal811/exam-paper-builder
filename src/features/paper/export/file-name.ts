import type { Letterhead } from "@/features/paper/model/letterhead";

/** For example "Class-IX-Social-Science-Set-A". */
export function paperFileName(letterhead: Letterhead, classNumeral: string) {
  const { subject, set } = letterhead;

  return ["Class", classNumeral, subject, set && `Set ${set}`]
    .filter(Boolean)
    .join(" ")
    .replace(/[\\/:*?"<>|]+/g, "")
    .trim()
    .replace(/\s+/g, "-");
}
