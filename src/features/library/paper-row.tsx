import Link from "next/link";

import { defaultLetterhead } from "@/features/paper/model/letterhead";
import { defaultQuestions } from "@/features/paper/model/questions";
import { useStoredText } from "@/lib/saved-state";

type PaperRowProps = {
  /** Shown until the paper's file is renamed. */
  defaultName: string;
  examName: string;
  href: string;
  storageKey: string;
};

function parse<T>(text: string | null, fallback: T): T {
  try {
    return text === null ? fallback : (JSON.parse(text) as T);
  } catch {
    return fallback;
  }
}

/** A paper's row, showing what is saved in it so far. */
export function PaperRow({
  defaultName,
  examName,
  href,
  storageKey,
}: PaperRowProps) {
  const name =
    parse(useStoredText(`${storageKey}:file-name`), "") || defaultName;
  const letterhead = parse(useStoredText(`${storageKey}:letterhead`), {
    ...defaultLetterhead,
    examName,
  });
  const questions = parse(
    useStoredText(`${storageKey}:questions`),
    defaultQuestions,
  );
  const count = Object.values(questions)
    .flat()
    .filter((question) => !question.archived).length;

  return (
    // The link is stretched over the row, so that all of it opens the paper.
    <tr className="relative hover:bg-foreground/5">
      <td className="px-2 py-3 font-medium break-all sm:px-4">
        <Link href={href} className="after:absolute after:inset-0">
          {name}
        </Link>
      </td>
      <td className="px-2 py-3 sm:px-4">{letterhead.subject}</td>
      <td className="px-2 py-3 sm:px-4">{letterhead.set}</td>
      <td className="px-2 py-3 sm:px-4 tabular-nums">{count}</td>
      <td className="px-2 py-3 sm:px-4 tabular-nums">{letterhead.maximumMarks}</td>
    </tr>
  );
}
