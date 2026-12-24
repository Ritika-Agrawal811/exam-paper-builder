import type { ComponentProps } from "react";

/** Centres content and applies the shared responsive page gutters. */
export function Container({ className = "", ...props }: ComponentProps<"div">) {
  return (
    <div
      className={`mx-auto w-full max-w-5xl px-4 sm:px-6 lg:px-8 ${className}`}
      {...props}
    />
  );
}
