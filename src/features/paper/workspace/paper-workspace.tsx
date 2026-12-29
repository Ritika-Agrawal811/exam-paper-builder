"use client";

import { Save } from "lucide-react";
import { useState, type ReactNode } from "react";

import { ArchivePanel } from "@/features/paper/editor/archive-panel";
import { InstructionsForm } from "@/features/paper/editor/instructions-form";
import { LetterheadForm } from "@/features/paper/editor/letterhead-form";
import { QuestionsForm } from "@/features/paper/editor/questions/questions-form";
import { SectionedInstructionsForm } from "@/features/paper/editor/sectioned-instructions-form";
import { SectionsPanel } from "@/features/paper/editor/sections-panel";
import { StylePanel } from "@/features/paper/editor/style-panel";
import { DownloadMenu } from "@/features/paper/export/download-menu";
import { PrintPaper } from "@/features/paper/export/print-paper";
import { openDraft } from "@/features/paper/files/draft";
import {
  fingerprint,
  type PaperIdentity,
  type StoredPaperFile,
} from "@/features/paper/files/paper-file";
import { ImportDialog } from "@/features/paper/import/import-dialog";
import {
  importQuestions,
  removeQuestion,
  restoreQuestion,
  setSectionQuestions,
} from "@/features/paper/model/question-operations";
import { defaultPaperStyle } from "@/features/paper/model/paper-style";
import type { PaperFormat } from "@/features/paper/model/formats";
import { usePaper } from "@/features/paper/model/use-paper";
import { Paper } from "@/features/paper/preview/paper";
import type { PaperTarget } from "@/features/paper/preview/paper-target";
import { FileNameField } from "@/features/paper/workspace/file-name-field";
import {
  showEditor,
  showInPreview,
} from "@/features/paper/workspace/show-editor";
import { useFileSync } from "@/features/paper/workspace/use-file-sync";
import {
  tabs,
  WorkspaceTabs,
  type TabId,
} from "@/features/paper/workspace/workspace-tabs";
import {
  readText,
  useIsBrowser,
  useSavedState,
  useSaveFailed,
} from "@/lib/saved-state";

type PaperWorkspaceProps = {
  /** Where this paper's unsaved work is kept in the browser. */
  storageKey: string;
  /** Says which paper this is. Its exam name is printed until edited. */
  identity: PaperIdentity;
  /** The paper's saved file, if it has one. */
  file: StoredPaperFile | null;
  classNumeral: string;
  /** Names the downloads until the paper is given another name. */
  defaultFileName: string;
  /** The pattern the paper follows. */
  format: PaperFormat;
};

export function PaperWorkspace(props: PaperWorkspaceProps) {
  // Unsaved work lives in the browser, so wait for it before showing any inputs.
  if (!useIsBrowser()) {
    return <p className="text-sm text-foreground/60">Loading your paper…</p>;
  }
  return <Workspace {...props} />;
}

function Workspace({
  storageKey,
  identity,
  file,
  classNumeral,
  defaultFileName,
  format,
}: PaperWorkspaceProps) {
  const { classId, examName } = identity;
  const [opened] = useState(() => {
    const defaults = {
      letterhead: { ...format.letterhead, examName },
      instructions: format.instructions,
      questions: format.questions,
      style: defaultPaperStyle,
      fileName: "",
    };
    return {
      ...openDraft(storageKey, readText, defaults, file),
      saved: file && { ...defaults, ...file.content },
    };
  });
  const [isOutOfStep, setIsOutOfStep] = useState(opened.isOutOfStep);
  const {
    paper,
    archived,
    paperStyle,
    setPaperStyle,
    letterhead,
    setLetterhead,
    instructions,
    setInstructions,
    questions,
    setQuestions,
  } = usePaper(storageKey, classNumeral, examName, format, opened.content);
  const saveFailed = useSaveFailed();
  const [customFileName, setCustomFileName] = useSavedState(
    `${storageKey}:file-name`,
    "",
    opened.content.fileName,
  );
  const fileName = customFileName || defaultFileName;
  const [activeTab, setActiveTab] = useState<TabId>("sections");
  const [sectionItem, setSectionItem] = useState("letterhead");
  const { sections } = paper;
  const sync = useFileSync({
    storageKey,
    identity,
    content: {
      letterhead,
      instructions,
      questions,
      style: paperStyle,
      fileName: customFileName,
    },
    downloadName: fileName,
    file,
    initialSynced: opened.synced,
  });

  /** Drops the browser's edits for what the file holds. */
  function takeSavedFile() {
    const { saved } = opened;
    if (!saved || !window.confirm("Replace your edits with the saved file?")) {
      return;
    }
    setLetterhead(saved.letterhead);
    setInstructions(saved.instructions);
    setQuestions(saved.questions);
    setPaperStyle(saved.style);
    setCustomFileName(saved.fileName);
    sync.accept(fingerprint(saved));
    setIsOutOfStep(false);
  }

  /** Goes from a part of the preview to where it is edited. */
  const openEditor = (target: PaperTarget) =>
    showEditor(target, (itemId) => {
      setActiveTab("sections");
      setSectionItem(itemId);
    });

  const panels: Record<TabId, ReactNode> = {
    style: <StylePanel value={paperStyle} onChange={setPaperStyle} />,
    sections: (
      <SectionsPanel
        activeId={sectionItem}
        onSelect={setSectionItem}
        subSections={sections.map((section) => ({
          ...section,
          content: (
            <QuestionsForm
              // Includes the archived ones, so that saving keeps them.
              questions={questions[section.id] ?? []}
              firstNumber={section.firstNumber}
              types={instructions.types}
              onPreview={(questionId) =>
                showInPreview(questionId, () => setActiveTab("preview"))
              }
              onChange={(changed) =>
                setQuestions((all) =>
                  setSectionQuestions(all, section.id, changed),
                )
              }
            />
          ),
        }))}
        letterheadForm={
          <LetterheadForm value={letterhead} onChange={setLetterhead} />
        }
        instructionsForm={
          format.layout === "table" ? (
            <InstructionsForm value={instructions} onChange={setInstructions} />
          ) : (
            <SectionedInstructionsForm
              value={instructions}
              onChange={setInstructions}
              defaults={format.instructions}
            />
          )
        }
      />
    ),
    preview: (
      <>
        <p className="mb-3 text-center text-sm text-foreground/60">
          Click any part of the paper to edit it.
        </p>
        <Paper {...paper} onSelect={openEditor} />
      </>
    ),
    archive: (
      <ArchivePanel
        groups={archived}
        onRestore={(sectionId, questionId) =>
          setQuestions((all) => restoreQuestion(all, sectionId, questionId))
        }
        onRemove={(sectionId, questionId) =>
          setQuestions((all) => removeQuestion(all, sectionId, questionId))
        }
      />
    ),
  };

  return (
    <>
      <PrintPaper {...paper} fileName={fileName} />
      {saveFailed && (
        <p
          role="alert"
          className="mb-3 rounded-md border border-red-500 px-3 py-2 text-sm"
        >
          The browser could not keep your latest changes, so press Save before
          leaving. Browser storage may be full or blocked.
        </p>
      )}
      {isOutOfStep && !sync.isSaved && (
        <div
          role="alert"
          className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-md border border-amber-500 px-3 py-2 text-sm"
        >
          <p>
            The saved file differs from your edits here. Saving will replace it.
          </p>
          <button
            type="button"
            onClick={takeSavedFile}
            className="cursor-pointer rounded-md border border-foreground/20 px-3 py-1 font-medium hover:bg-foreground/5"
          >
            Use saved file
          </button>
        </div>
      )}
      <div className="mb-4">
        <FileNameField value={fileName} onChange={setCustomFileName} />
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-foreground/10 pb-3">
        <WorkspaceTabs activeTab={activeTab} onSelect={setActiveTab} />
        <div className="ml-auto flex gap-2">
          <ImportDialog
            classId={classId}
            sections={sections}
            types={instructions.types}
            onImport={(imported, mode) =>
              setQuestions((all) => importQuestions(all, imported, mode))
            }
          />
          <DownloadMenu paper={paper} fileName={fileName} />
          <button
            type="button"
            onClick={() => void sync.save()}
            disabled={sync.isSaving}
            className="flex cursor-pointer items-center gap-2 rounded-md bg-foreground px-3 py-2 text-sm font-medium text-background disabled:cursor-wait disabled:opacity-60"
          >
            <Save aria-hidden className="size-4" />
            Save
          </button>
        </div>
      </div>
      <p role="status" className="mt-2 text-right text-xs text-foreground/60">
        {sync.isSaving
          ? "Saving…"
          : sync.message || (sync.isSaved ? "Saved" : "Not saved to a file")}
      </p>

      {/* Both panels stay mounted so their state survives tab switches. */}
      {tabs.map(({ id }) => (
        <div
          key={id}
          id={`panel-${id}`}
          role="tabpanel"
          aria-labelledby={`tab-${id}`}
          hidden={activeTab !== id}
          className="pt-6"
        >
          {panels[id]}
        </div>
      ))}
    </>
  );
}
