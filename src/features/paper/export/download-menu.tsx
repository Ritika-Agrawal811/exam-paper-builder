import { ChevronDown, Download, FileText, FileType } from "lucide-react";
import { useState } from "react";

import { paperFileName } from "@/features/paper/export/file-name";
import type { PaperData } from "@/features/paper/model/paper";

const formats = [
  { id: "word", label: "Word document", icon: FileText },
  { id: "pdf", label: "PDF", icon: FileType },
] as const;

type Format = (typeof formats)[number]["id"];

async function downloadWord(paper: PaperData) {
  // Loaded on demand, since it is large and only needed here.
  const { createWordFile } = await import("@/features/paper/export/word/create-word-file");
  const url = URL.createObjectURL(await createWordFile(paper));
  const link = document.createElement("a");
  link.href = url;
  link.download = `${paperFileName(paper.letterhead, paper.classNumeral)}.docx`;
  link.click();
  URL.revokeObjectURL(url);
}

export function DownloadMenu({ paper }: { paper: PaperData }) {
  const [isOpen, setIsOpen] = useState(false);
  const [message, setMessage] = useState("");

  async function download(format: Format) {
    setIsOpen(false);

    if (format === "pdf") {
      setMessage("");
      // PrintPaper prepares the page; "Save as PDF" is in the print dialog.
      window.print();
      return;
    }

    setMessage("Preparing the Word document…");
    try {
      await downloadWord(paper);
      setMessage("");
    } catch (error) {
      console.error(error);
      setMessage("The Word document could not be created.");
    }
  }

  return (
    <div
      className="relative ml-auto"
      // Close when focus leaves the menu, including clicks elsewhere.
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setIsOpen(false);
        }
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape") setIsOpen(false);
      }}
    >
      <button
        type="button"
        aria-expanded={isOpen}
        onClick={(event) => {
          // Safari does not focus buttons on click, which onBlur relies on.
          event.currentTarget.focus();
          setIsOpen((open) => !open);
          setMessage("");
        }}
        className="flex cursor-pointer items-center gap-2 rounded-md border border-foreground/20 px-3 py-2 text-sm font-medium hover:bg-foreground/5"
      >
        <Download aria-hidden className="size-4" />
        Download
        <ChevronDown aria-hidden className="size-4" />
      </button>

      {isOpen && (
        <ul className="absolute right-0 z-10 mt-2 w-48 rounded-md border border-foreground/10 bg-background p-1 shadow-lg">
          {formats.map(({ id, label, icon: Icon }) => (
            <li key={id}>
              <button
                type="button"
                onClick={(event) => {
                  event.currentTarget.focus();
                  void download(id);
                }}
                className="flex w-full cursor-pointer items-center gap-2 rounded px-3 py-2 text-left text-sm hover:bg-foreground/5"
              >
                <Icon aria-hidden className="size-4" />
                {label}
              </button>
            </li>
          ))}
        </ul>
      )}

      <p
        role="status"
        className="absolute right-0 top-full mt-4 whitespace-nowrap text-xs text-foreground/60"
      >
        {!isOpen && message}
      </p>
    </div>
  );
}
