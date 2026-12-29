import { Trash2 } from "lucide-react";
import Link from "next/link";

import { openDraft, paperSavedKeys } from "@/features/paper/files/draft";
import type { PaperFile } from "@/features/paper/files/paper-file";
import type { PaperFormat } from "@/features/paper/model/formats";
import { defaultPaperStyle } from "@/features/paper/model/paper-style";
import { useStoredTexts } from "@/lib/saved-state";

type PaperRowProps = {
  /** Shown until the paper's file is renamed. */
  defaultName: string;
  examName: string;
  href: string;
  storageKey: string;
  /** Says what an untouched paper holds. */
  format: PaperFormat;
  /** The paper's saved file, if it has one. */
  file: PaperFile | null;
  /** Given the name the row shows. */
  onDelete: (name: string) => void;
};

/** A paper's row, showing what is in it so far. */
export function PaperRow({
  defaultName,
  examName,
  href,
  storageKey,
  format,
  file,
  onDelete,
}: PaperRowProps) {
  const texts = useStoredTexts(paperSavedKeys(storageKey));
  const { content } = openDraft(
    storageKey,
    (key) => texts.get(key) ?? null,
    {
      letterhead: { ...format.letterhead, examName },
      instructions: format.instructions,
      questions: format.questions,
      style: defaultPaperStyle,
      fileName: "",
    },
    file,
  );
  const { letterhead } = content;
  const name = content.fileName || defaultName;
  const count = Object.values(content.questions)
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
