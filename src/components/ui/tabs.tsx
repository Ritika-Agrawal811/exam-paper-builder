import type { KeyboardEvent, ReactNode } from "react";

type TabsProps<Id extends string> = {
  label: string;
  items: readonly { id: Id; label: ReactNode }[];
  active: Id;
  onSelect: (id: Id) => void;
  /** Id of the element the tabs change. */
  controls: string;
  className: string;
  tabClassName: string;
};

/** A row of tabs that also works with the arrow keys. */
export function Tabs<Id extends string>({
  label,
  items,
  active,
  onSelect,
  controls,
  className,
  tabClassName,
}: TabsProps<Id>) {
  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;

    event.preventDefault();
    const step = event.key === "ArrowRight" ? 1 : -1;
    const current = items.findIndex(({ id }) => id === active);
    const next = (current + step + items.length) % items.length;
    onSelect(items[next].id);
    event.currentTarget.querySelectorAll("button")[next].focus();
  }

  return (
    <div
      role="tablist"
      aria-label={label}
      onKeyDown={handleKeyDown}
      className={className}
    >
      {items.map((item) => (
        <button
          key={item.id}
          type="button"
          role="tab"
          aria-selected={active === item.id}
          aria-controls={controls}
          tabIndex={active === item.id ? 0 : -1}
          onClick={() => onSelect(item.id)}
          className={tabClassName}
        >
          {item.label}
        </button>
      ))}
    </div>
  );
}
