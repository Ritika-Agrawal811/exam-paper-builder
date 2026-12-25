/** Placeholder matching the class page's heading, tab bar and panel. */
export function WorkspaceSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading class" className="animate-pulse">
      <div className="mt-4 mb-6 h-8 w-40 rounded bg-foreground/10 sm:h-9" />
      <div className="border-b border-foreground/10 pb-3">
        <div className="h-9 w-64 rounded-md bg-foreground/10" />
      </div>
      <div className="mt-6 h-48 rounded-lg bg-foreground/5" />
    </div>
  );
}
