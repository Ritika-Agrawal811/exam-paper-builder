type ImportSummaryProps = {
  /** How many questions the file has for each section. */
  summary: { name: string; count: number }[];
};

export function ImportSummary({ summary }: ImportSummaryProps) {
  const total = summary.reduce((sum, { count }) => sum + count, 0);

  return (
    <table className="mt-2 w-full tabular-nums">
      <thead>
        <tr className="border-b border-foreground/10 text-foreground/60">
          <th className="py-1 text-left font-medium">Section</th>
          <th className="py-1 text-right font-medium">
            Questions
          </th>
        </tr>
      </thead>
      <tbody>
        {summary.map(({ name, count }) => (
          <tr key={name}>
            <td className="py-1">{name}</td>
            <td className="py-1 text-right">{count}</td>
          </tr>
        ))}
      </tbody>
      <tfoot>
        <tr className="border-t border-foreground/10 font-semibold">
          <th className="py-1 text-left">Total</th>
          <td className="py-1 text-right">{total}</td>
        </tr>
      </tfoot>
    </table>
  );
}
