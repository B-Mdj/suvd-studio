export interface SummaryRow {
  label: string;
  value: string;
}

export function SummaryRows({ rows }: { rows: readonly SummaryRow[] }) {
  return rows.map(({ label, value }) => (
    <div
      key={label}
      className="flex justify-between gap-4 border-t border-brass/55 py-3 leading-[1.5]"
    >
      <dt className="text-[13px] text-paper/78">{label}</dt>
      <dd className="text-right text-sm tabular-nums">{value}</dd>
    </div>
  ));
}
