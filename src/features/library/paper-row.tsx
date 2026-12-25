import { Trash2 } from "lucide-react";
import Link from "next/link";

import type { PaperFormat } from "@/features/paper/model/formats";
import { useStoredText } from "@/lib/saved-state";

type PaperRowProps = {
  /** Shown until the paper's file is renamed. */
  defaultName: string;
  examName: string;
  href: string;
  storageKey: string;
  /** Says what an untouched paper holds. */
  format: PaperFormat;
  /** Given the name the row shows. */
  onDelete: (name: string) => void;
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
  format,
  onDelete,
}: PaperRowProps) {
  const name =
    parse(useStoredText(`${storageKey}:file-name`), "") || defaultName;
  const letterhead = parse(useStoredText(`${storageKey}:letterhead`), {
    ...format.letterhead,
    examName,
  });
  const questions = parse(
    useStoredText(`${storageKey}:questions`),
    format.questions,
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
      <td className="w-10 py-1 pr-1 sm:pr-2">
        {/* Raised above the row's link. */}
        <button
          type="button"
          aria-label={`Delete ${name}`}
          title="Delete"
          onClick={() => onDelete(name)}
          className="relative z-10 cursor-pointer rounded-md p-2 text-foreground/60 hover:bg-red-500/10 hover:text-red-600"
        >
          <Trash2 aria-hidden className="size-4" />
        </button>
      </td>
    </tr>
  );
}
