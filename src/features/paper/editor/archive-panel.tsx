import { Archive, ArchiveRestore, Trash2 } from "lucide-react";

import { kindName, type Question } from "@/features/paper/model/questions";
import { IconButton } from "@/components/ui/icon-button";

type ArchivePanelProps = {
  /** Sections that have archived questions. */
  groups: {
    id: string;
    letter: string;
    name: string;
    questions: Question[];
  }[];
  onRestore: (sectionId: string, questionId: string) => void;
  onRemove: (sectionId: string, questionId: string) => void;
};

export function ArchivePanel({ groups, onRestore, onRemove }: ArchivePanelProps) {
  if (groups.length === 0) {
    return (
      <div className="flex flex-col items-center rounded-lg border border-dashed border-foreground/20 px-4 py-16 text-center">
        <Archive aria-hidden className="mb-3 size-8 text-foreground/50" />
        <p className="font-medium">No archived questions</p>
        <p className="mt-1 text-sm text-foreground/60">
          Questions you archive are kept here, off the paper.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {groups.map((group) => (
        <section key={group.id}>
          <h2 className="mb-2 font-semibold">
            Section {group.letter} – {group.name}
          </h2>
          <ul className="space-y-2">
            {group.questions.map((question) => (
              <li
                key={question.id}
                className="flex items-center gap-2 rounded-md border border-foreground/15 p-2"
              >
                <div className="min-w-0 flex-1 px-2">
                  <p className="truncate text-sm">
                    {question.text || "Untitled question"}
                  </p>
                  <p className="text-xs text-foreground/60">
                    {kindName(question.kind)}
                  </p>
                </div>
                <IconButton
                  icon={ArchiveRestore}
                  tooltip="Restore"
                  onClick={() => onRestore(group.id, question.id)}
                />
                <IconButton
                  icon={Trash2}
                  tooltip="Delete"
                  onClick={() => onRemove(group.id, question.id)}
                />
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
