type ClassCardProps = {
  title: string;
};

/** A class option drawn as a miniature exam paper. Stays white in dark mode, like paper. */
export function ClassCard({ title }: ClassCardProps) {
  return (
    <article className="flex aspect-[3/4] flex-col border border-neutral-300 bg-white p-3 text-neutral-900 shadow-md sm:p-4">
      <header className="border-b-4 border-double border-neutral-800 pb-2 text-center">
        <p className="text-[0.625rem] uppercase tracking-widest text-neutral-500">
          Examination
        </p>
        <h2 className="mt-1 text-base font-bold sm:text-lg">{title}</h2>
      </header>

      {/* Decorative paper content, hidden from screen readers. */}
      <div aria-hidden className="flex flex-1 flex-col">
        <div className="flex justify-between py-2 text-[0.625rem] text-neutral-500">
          <span>Time: ____</span>
          <span>Marks: ____</span>
        </div>

        <ol className="flex flex-1 flex-col justify-evenly border-t border-neutral-200">
          {[1, 2, 3, 4].map((question) => (
            <li key={question} className="flex items-end gap-2">
              <span className="text-[0.625rem] leading-none text-neutral-500">
                Q{question}.
              </span>
              <span className="flex-1 border-b border-neutral-300" />
            </li>
          ))}
        </ol>
      </div>
    </article>
  );
}
