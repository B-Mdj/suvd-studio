import { Leader } from "@/components/leader";

export interface SummaryRow {
  label: string;
  value: string;
}

export function SummaryRows({ rows }: { rows: readonly SummaryRow[] }) {
  return rows.map(({ label, value }) => (
    <div key={label} className="flex items-baseline gap-2 py-[7px] leading-[1.5]">
      <dt className="flex flex-1 items-baseline gap-2 text-[13px] text-paper/78">
        {label}
        <Leader />
      </dt>
      <dd className="max-w-[65%] text-right text-sm tabular-nums">{value}</dd>
    </div>
  ));
}
