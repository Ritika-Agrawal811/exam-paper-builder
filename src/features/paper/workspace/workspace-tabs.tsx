import { Archive, Eye, LayoutList, SlidersHorizontal } from "lucide-react";
import type { KeyboardEvent } from "react";

export const tabs = [
  { id: "style", label: "Style", icon: SlidersHorizontal },
  { id: "sections", label: "Sections", icon: LayoutList },
  { id: "preview", label: "Preview", icon: Eye },
  { id: "archive", label: "Archive", icon: Archive },
] as const;

export type TabId = (typeof tabs)[number]["id"];

type WorkspaceTabsProps = {
  activeTab: TabId;
  onSelect: (tab: TabId) => void;
};

export function WorkspaceTabs({ activeTab, onSelect }: WorkspaceTabsProps) {
  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;

    event.preventDefault();
    const step = event.key === "ArrowRight" ? 1 : -1;
    const current = tabs.findIndex((tab) => tab.id === activeTab);
    const next = tabs[(current + step + tabs.length) % tabs.length];
    onSelect(next.id);
    document.getElementById(`tab-${next.id}`)?.focus();
  }

  return (
    <div
      role="tablist"
      aria-label="Exam paper"
      onKeyDown={handleKeyDown}
      className="flex flex-wrap gap-1"
    >
      {tabs.map(({ id, label, icon: Icon }) => (
        <button
          key={id}
          id={`tab-${id}`}
          type="button"
          role="tab"
          aria-selected={activeTab === id}
          aria-controls={`panel-${id}`}
          tabIndex={activeTab === id ? 0 : -1}
          onClick={() => onSelect(id)}
          className="flex cursor-pointer items-center gap-2 rounded-md px-3 py-2 text-sm font-medium text-foreground/70 hover:bg-foreground/5 aria-selected:bg-foreground aria-selected:text-background"
        >
          <Icon aria-hidden className="size-4" />
          {label}
        </button>
      ))}
    </div>
  );
}
