import { flushSync } from "react-dom";

import { highlight, type PaperTarget } from "@/features/paper/preview/paper-target";

/** Goes from a part of the preview to where it is edited. */
export function showEditor(
  { itemId, questionId }: PaperTarget,
  /** Should put the editor for this sidebar item on screen. */
  show: (itemId: string) => void,
) {
  // The editor has to be on screen before it can be scrolled to.
  flushSync(() => show(itemId));

  const card = questionId
    ? document.getElementById(`question-${questionId}`)
    : null;
  const toggle = card?.querySelector<HTMLButtonElement>(
    "button[aria-expanded]",
  );
  if (toggle?.getAttribute("aria-expanded") === "false") toggle.click();

  const target =
    toggle ??
    document.querySelector<HTMLElement>("#panel-sections [aria-current]");
  target?.focus({ preventScroll: true });
  const editor = card ?? document.getElementById("section-editor");
  if (!editor) return;
  highlight(editor);
  editor.scrollIntoView({ block: "start" });
}

/** Goes from a question's editor to where it is printed. */
export function showInPreview(
  questionId: string,
  /** Should put the preview on screen. */
  show: () => void,
) {
  flushSync(show);

  const target = document.querySelector<HTMLElement>(
    `#panel-preview [data-paper-question="${CSS.escape(questionId)}"]`,
  );
  if (!target) return;
  target.focus({ preventScroll: true });
  highlight(target);
  target.scrollIntoView({ block: "center" });
}
