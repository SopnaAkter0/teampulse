import { formatShort, workingDayDate, type Schedule } from "@/lib/engine";
import { cx } from "./ui";

export interface GanttRow {
  id: string;
  name: string;
  meta?: string;
  highlight?: boolean;
}

/** Pure presentational Gantt chart; works in server and client components. */
export function Gantt({
  rows,
  schedule,
  baseline,
  start,
  showSlack = true,
  labelWidth = 220,
  rowHeight = 52,
}: {
  rows: GanttRow[];
  schedule: Schedule;
  baseline?: Schedule;
  start: Date;
  showSlack?: boolean;
  labelWidth?: number;
  rowHeight?: number;
}) {
  const span = Math.max(schedule.totalDays, baseline?.totalDays ?? 0, 5);
  const scale = Math.ceil((span + 3) / 5) * 5;
  const pct = (d: number) => `${(d / scale) * 100}%`;
  const weeks = Array.from({ length: scale / 5 }, (_, i) => i * 5);
  const grid = { gridTemplateColumns: `${labelWidth}px minmax(0, 1fr)` };

  return (
    <div className="flex min-w-[680px] flex-col">
      <div className="grid gap-4 border-b border-line pb-2.5" style={grid}>
        <span className="text-xs font-semibold text-muted">Task</span>
        <div className="relative h-[18px]">
          {weeks.map((w) => (
            <span key={w} className="absolute whitespace-nowrap text-xs text-muted" style={{ left: pct(w) }}>
              {formatShort(workingDayDate(start, w))}
            </span>
          ))}
        </div>
      </div>
      {rows.map((row) => {
        const t = schedule.tasks[row.id];
        const b = baseline?.tasks[row.id];
        if (!t) return null;
        const shift = b ? t.ef - b.ef : 0;
        return (
          <div key={row.id} className="grid items-center gap-4 border-b border-[#F3F3FA]" style={{ ...grid, height: rowHeight }}>
            <div className="flex min-w-0 flex-col gap-0.5">
              <span className={cx("truncate text-sm", row.highlight ? "font-bold" : "font-semibold")}>{row.name}</span>
              {row.meta && <span className="truncate text-xs text-muted">{row.meta}</span>}
            </div>
            <div className="relative" style={{ height: rowHeight }}>
              {weeks.map((w) => (
                <span key={w} className="absolute inset-y-0 w-px bg-[#F0F0F8]" style={{ left: pct(w) }} />
              ))}
              {b && (
                <span
                  className="absolute rounded-[7px] border-[1.5px] border-dashed border-[#8B8DA8]"
                  style={{ top: rowHeight / 2 - 11, height: 22, left: pct(b.es), width: pct(b.duration) }}
                  title="Baseline"
                />
              )}
              {showSlack && t.slack > 0 && (
                <span
                  className="absolute rounded-r-lg border border-l-0 border-dashed border-[#7BA62A] bg-[#E3F5B0]"
                  style={{ top: rowHeight / 2 - 10, height: 20, left: pct(t.ef), width: pct(t.slack) }}
                  title={`${t.slack} days of slack`}
                />
              )}
              <span
                className={cx(
                  "absolute rounded-lg transition-[left,width] duration-300",
                  t.critical ? "bg-crit" : "bg-violet",
                  row.highlight && "shadow-[0_0_0_2px_#fff,0_0_0_4px_#13143A]",
                )}
                style={{
                  top: rowHeight / 2 - (b ? 8 : 12),
                  height: b ? 16 : 24,
                  left: pct(t.es),
                  width: pct(t.duration),
                }}
                title={`${row.name}: day ${t.es}–${t.ef}`}
              />
              {shift > 0 && (
                <span
                  className="absolute whitespace-nowrap text-xs font-bold text-crit-ink"
                  style={{ top: rowHeight / 2 - 9, left: `calc(${pct(t.ef)} + 6px)` }}
                >
                  +{shift}d
                </span>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function GanttLegend({ baseline }: { baseline?: boolean }) {
  return (
    <div className="flex flex-wrap gap-4 text-[13px] text-body">
      {baseline && (
        <span className="flex items-center gap-2">
          <span className="h-2.5 w-5 rounded border-[1.5px] border-dashed border-[#8B8DA8]" />
          Baseline
        </span>
      )}
      <span className="flex items-center gap-2">
        <span className="h-2.5 w-5 rounded bg-crit" />
        Critical
      </span>
      <span className="flex items-center gap-2">
        <span className="h-2.5 w-5 rounded bg-violet" />
        Has slack
      </span>
      {!baseline && (
        <span className="flex items-center gap-2">
          <span className="h-2.5 w-5 rounded border border-dashed border-[#7BA62A] bg-[#E3F5B0]" />
          Slack
        </span>
      )}
    </div>
  );
}
