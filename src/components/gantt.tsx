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
      <div className="grid gap-4 rounded-xl bg-panel-2 px-3 py-2.5" style={grid}>
        <span className="text-[10px] font-bold tracking-[0.06em] text-subtle uppercase">Task</span>
        <div className="relative h-[18px]">
          {weeks.map((w) => (
            <span key={w} className="absolute whitespace-nowrap text-[10px] font-bold tracking-[0.06em] text-subtle uppercase" style={{ left: pct(w) }}>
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
          <div key={row.id} className={cx("grid items-center gap-4 rounded-xl px-3 transition-colors hover:bg-panel-2", row.highlight && "bg-[#F3FBDD] hover:bg-[#F3FBDD]")} style={{ ...grid, height: rowHeight }}>
            <div className="flex min-w-0 flex-col gap-0.5">
              <span className={cx("truncate text-sm", row.highlight ? "font-bold" : "font-semibold")}>{row.name}</span>
              {row.meta && <span className="truncate text-xs text-muted">{row.meta}</span>}
            </div>
            <div className="relative" style={{ height: rowHeight }}>
              {weeks.map((w) => (
                <span key={w} className="absolute inset-y-0 w-px bg-line" style={{ left: pct(w) }} />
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
                  className="tp-slack absolute rounded-r-lg"
                  style={{ top: rowHeight / 2 - 10, height: 20, left: pct(t.ef), width: pct(t.slack) }}
                  title={`${t.slack} days of slack`}
                />
              )}
              <span
                className={cx(
                  "absolute rounded-lg transition-[left,width] duration-300",
                  t.critical ? "bg-gradient-to-r from-crit to-[#F47A88]" : "bg-gradient-to-r from-violet to-[#BDB3FF]",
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
                  className="absolute rounded-md bg-crit-soft px-1.5 py-px text-[11px] font-bold whitespace-nowrap text-crit-ink"
                  style={{ top: rowHeight / 2 - 10, left: `calc(${pct(t.ef)} + 6px)` }}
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
    <div className="flex flex-wrap gap-4 rounded-xl bg-panel-2 px-3.5 py-2 text-xs font-medium text-body">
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
          <span className="tp-slack h-2.5 w-5 rounded" />
          Slack
        </span>
      )}
    </div>
  );
}
