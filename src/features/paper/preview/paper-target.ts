/** The editor that a part of the preview comes from. */
export type PaperTarget = {
  /** An item in the Sections sidebar. */
  itemId: string;
  questionId?: string;
};

/**
 * Borders the editor that was jumped to, in the preview's blue, until something
 * outside it is clicked.
 */
export function highlight(element: HTMLElement) {
  document
    .querySelectorAll("[data-highlight]")
    .forEach((other) => other.removeAttribute("data-highlight"));
  element.setAttribute("data-highlight", "");

  function clear(event: Event) {
    // Still marked means no later jump has taken the border elsewhere.
    const marked = element.hasAttribute("data-highlight");
    if (marked && element.contains(event.target as Node)) return;
    element.removeAttribute("data-highlight");
    document.removeEventListener("click", clear, true);
  }
  // Capturing, so the click that asked for this jump does not clear it.
  document.addEventListener("click", clear, true);
}

/**
 * Props that make a part of the preview open its editor. Without a handler, as
 * when printing, the part is left as plain paper.
 */
export function editable(
  onSelect: ((target: PaperTarget) => void) | undefined,
  target: PaperTarget,
  title: string,
  className = "",
) {
  if (!onSelect) return { className };

  return {
    // Lets the editor find a question on the paper.
    "data-paper-question": target.questionId,
    className: `${className} data-highlight:bg-blue-500/10 data-highlight:outline-2 cursor-pointer -outline-offset-2 outline-blue-600 hover:bg-blue-500/10 hover:outline-2 focus-visible:bg-blue-500/10 focus-visible:outline-2`,
    title,
    tabIndex: 0,
    onClick: () => onSelect(target),
    onKeyDown: (event: { key: string; preventDefault: () => void }) => {
      if (event.key !== "Enter" && event.key !== " ") return;
      event.preventDefault();
      onSelect(target);
    },
  };
}
