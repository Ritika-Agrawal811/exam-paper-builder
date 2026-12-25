"use client";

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
import { ImportDialog } from "@/features/paper/import/import-dialog";
import {
  importQuestions,
  removeQuestion,
  restoreQuestion,
  setSectionQuestions,
} from "@/features/paper/model/question-operations";
import type { PaperFormat } from "@/features/paper/model/formats";
import { usePaper } from "@/features/paper/model/use-paper";
import { Paper } from "@/features/paper/preview/paper";
import type { PaperTarget } from "@/features/paper/preview/paper-target";
import { FileNameField } from "@/features/paper/workspace/file-name-field";
import { showEditor } from "@/features/paper/workspace/show-editor";
import {
  tabs,
  WorkspaceTabs,
  type TabId,
} from "@/features/paper/workspace/workspace-tabs";
import { useIsBrowser, useSavedState, useSaveFailed } from "@/lib/saved-state";

type PaperWorkspaceProps = {
  /** Where this paper's work is saved. */
  storageKey: string;
  classId: string;
  classNumeral: string;
  /** Printed in the letterhead until it is edited. */
  examName: string;
  /** Names the downloads until the paper is given another name. */
  defaultFileName: string;
  /** The pattern the paper follows. */
  format: PaperFormat;
};

export function PaperWorkspace(props: PaperWorkspaceProps) {
  // Saved work lives in the browser, so wait for it before showing any inputs.
  if (!useIsBrowser()) {
    return <p className="text-sm text-foreground/60">Loading your paper…</p>;
  }
  return <Workspace {...props} />;
}

function Workspace({
  storageKey,
  classId,
  classNumeral,
  examName,
  defaultFileName,
  format,
}: PaperWorkspaceProps) {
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
  } = usePaper(storageKey, classNumeral, examName, format);
  const saveFailed = useSaveFailed();
  const [customFileName, setCustomFileName] = useSavedState(
    `${storageKey}:file-name`,
    "",
  );
  const fileName = customFileName || defaultFileName;
  const [activeTab, setActiveTab] = useState<TabId>("sections");
  const [sectionItem, setSectionItem] = useState("letterhead");
  const { sections } = paper;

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
          Your latest changes could not be saved, so a refresh will lose them.
          Browser storage may be full or blocked. Try smaller images.
        </p>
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
        </div>
      </div>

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
