import type { LucideIcon } from "lucide-react";
import type { ComponentProps } from "react";

type IconButtonProps = Omit<ComponentProps<"button">, "children"> & {
  icon: LucideIcon;
  /** Shown in the tooltip. */
  tooltip: string;
};

/** An icon only button with a tooltip on hover and keyboard focus. */
export function IconButton({ icon: Icon, tooltip, ...props }: IconButtonProps) {
  return (
    <span className="group/tooltip relative inline-flex">
      <button
        type="button"
        aria-label={tooltip}
        className="cursor-pointer rounded-md p-2 text-foreground/60 hover:bg-foreground/5 hover:text-foreground"
        {...props}
      >
        <Icon aria-hidden className="size-4" />
      </button>
      {/* Hidden from screen readers, which already get the button's label. */}
      <span
        aria-hidden
        className="pointer-events-none invisible absolute bottom-full left-1/2 z-10 mb-1 -translate-x-1/2 whitespace-nowrap rounded bg-foreground px-2 py-1 text-xs text-background opacity-0 transition-opacity group-has-focus-visible/tooltip:visible group-has-focus-visible/tooltip:opacity-100 group-hover/tooltip:visible group-hover/tooltip:opacity-100"
      >
        {tooltip}
      </span>
    </span>
  );
}
