"use client";

import { BookOpen, School, ScrollText, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

type SectionsPanelProps = {
  /** "letterhead", "instructions" or "section-<id>". */
  activeId: string;
  onSelect: (id: string) => void;
  letterheadForm: ReactNode;
  instructionsForm: ReactNode;
  /** The paper's sections, as listed in General Instructions. */
  subSections: {
    id: string;
    letter: string;
    name: string;
    content: ReactNode;
  }[];
};

type Item = {
  id: string;
  label: string;
  icon: LucideIcon;
  title: string;
  description: string;
  content?: ReactNode;
};

export function SectionsPanel({
  letterheadForm,
  instructionsForm,
  subSections,
  activeId,
  onSelect,
}: SectionsPanelProps) {

  const mainItems: Item[] = [
    {
      id: "letterhead",
      label: "Letterhead",
      icon: School,
      title: "Letterhead",
      description: "The heading printed at the top of the paper.",
      content: letterheadForm,
    },
    {
      id: "instructions",
      label: "General Instructions",
      icon: ScrollText,
      title: "General Instructions",
      description: "Printed as a bulleted list below the letterhead.",
      content: instructionsForm,
    },
  ];
  const subItems: Item[] = subSections.map(({ id, letter, name, content }) => ({
    id: `section-${id}`,
    content,
    label: `${letter}. ${name}`,
    icon: BookOpen,
    title: `Section ${letter} – ${name}`,
    description: "Questions appear in the paper's table in this order.",
  }));

  // Falls back if the open section has since been removed.
  const active =
    [...mainItems, ...subItems].find((item) => item.id === activeId) ??
    mainItems[0];

  function renderItems(items: Item[]) {
    return (
      <ul className="flex flex-wrap gap-1 md:flex-col">
        {items.map(({ id, label, icon: Icon }) => (
          <li key={id}>
            <button
              type="button"
              aria-current={active.id === id ? "true" : undefined}
              onClick={() => onSelect(id)}
              className="flex w-full cursor-pointer items-center gap-2 rounded-md px-3 py-2 text-left text-sm font-medium text-foreground/70 hover:bg-foreground/5 aria-current:bg-foreground/10 aria-current:text-foreground"
            >
              <Icon aria-hidden className="size-4 shrink-0" />
              {label}
            </button>
          </li>
        ))}
      </ul>
    );
  }

  return (
    <div className="flex flex-col gap-4 md:flex-row md:gap-6">
      <nav aria-label="Paper sections" className="md:w-52 md:shrink-0">
        {renderItems(mainItems)}
        {subItems.length > 0 && (
          <div className="mt-3 border-t border-foreground/10 pt-3">
            <h2 className="mb-2 px-3 text-xs font-semibold uppercase tracking-wide text-foreground/50">
              Sub Section
            </h2>
            {renderItems(subItems)}
          </div>
        )}
      </nav>

      <section
        id="section-editor"
        className="min-h-64 min-w-0 flex-1 rounded-lg border border-foreground/10 p-4 outline-blue-600 data-highlight:outline-2 sm:p-6"
      >
        <h2 className="font-semibold">{active.title}</h2>
        <p className="mt-1 text-sm text-foreground/60">{active.description}</p>
        {/* Keyed so inputs are not reused between items. */}
        <div key={active.id}>{active.content}</div>
      </section>
    </div>
  );
}
