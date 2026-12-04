import Link from "next/link";
import { deleteScenario } from "@/app/actions/projects";
import { PlusIcon, SimulatorIcon, TrashIcon } from "@/components/icons";
import { btn, Card, CardHead, cx, DelayChip, EmptyState, ProjectHero } from "@/components/ui";
import { getProject, requireUser, scenarioDelays, toEngine } from "@/lib/dal";
import { computeSchedule, finishDate, formatLong, scoreRisks, simulate } from "@/lib/engine";

// Reads the session on every request, so navigation waits on the server.
export const instant = false;

export const metadata = { title: "Scenarios" };

const TONES = {
  ok: { chip: "bg-lime-soft text-lime-ink", strip: "bg-lime-ink", bar: "bg-lime-ink" },
  warn: { chip: "bg-warn-soft text-warn-ink", strip: "bg-[#F5B83D]", bar: "bg-[#F5B83D]" },
  bad: { chip: "bg-crit-soft text-crit-ink", strip: "bg-crit", bar: "bg-crit" },
} as const;

const shortDate = (d: Date) => formatLong(d).split(", ")[1] ?? formatLong(d);

export default async function ScenariosPage({ params }: PageProps<"/projects/[id]/scenarios">) {
  const { id } = await params;
  const user = await requireUser();
  const project = await getProject(user.id, id);
  const { tasks, deps } = toEngine(project);
  const names = new Map(tasks.map((t) => [t.id, t.name]));
  const start = project.startDate;
  const crumb = <>Projects / {project.name}</>;

  const newButton = (
    <Link href={`/projects/${project.id}/simulator`} className="inline-flex h-11 items-center gap-2 rounded-xl bg-lime px-5 text-sm font-bold text-ink no-underline transition hover:-translate-y-0.5">
      <PlusIcon size={16} /> New scenario
    </Link>
  );

  if (tasks.length === 0) {
    return (
      <>
        <ProjectHero crumb={crumb} title="Compare the futures." subtitle="Scenarios compare delays against your plan." />
        <EmptyState title="Add tasks first">
          <p className="m-0 text-sm text-muted">Scenarios compare delays against your plan.</p>
          <Link href={`/projects/${project.id}`} className="text-sm font-semibold text-link">Go to Plan →</Link>
        </EmptyState>
      </>
    );
  }

  const baseline = computeSchedule(tasks, deps);
  const columns = [
    { id: null as string | null, name: "Baseline", delays: {} as Record<string, number> },
    ...project.scenarios.map((s) => ({ id: s.id as string | null, name: s.name, delays: scenarioDelays(s) })),
  ].map((c) => {
    const r = simulate(tasks, deps, c.delays);
    const risks = scoreRisks(tasks, deps, r.simulated);
    const top = Object.values(risks).sort((a, b) => b.score - a.score)[0];
    const pathChanged = r.simulated.criticalPath.join() !== baseline.criticalPath.join();
    const tone: keyof typeof TONES = r.deltaDays === 0 ? "ok" : r.absorbedDays > 0 ? "warn" : "bad";
    return { ...c, r, top, pathChanged, tone };
  });

  const saved = columns.slice(1);
  const worst = saved.reduce((m, c) => Math.max(m, c.r.deltaDays), 0);
  const absorbedAll = saved.filter((c) => c.r.deltaDays === 0).length;
  const maxImpact = Math.max(1, worst);

  return (
    <>
      <ProjectHero
        crumb={crumb}
        title="Compare the futures."
        subtitle="Each scenario stores only its delays, so it stays in step when the plan changes."
        actions={newButton}
        stats={[
          { label: "Baseline finish", value: shortDate(finishDate(start, baseline.totalDays)), unit: `${baseline.totalDays} working days`, tone: "white" },
          { label: "Saved scenarios", value: saved.length, unit: saved.length === 1 ? "what-if" : "what-ifs" },
          { label: "Worst case", value: worst ? `+${worst}d` : "On time", unit: worst ? "deadline impact" : "no slips", tone: worst ? "crit" : "lime" },
          { label: "Fully absorbed", value: `${absorbedAll}/${saved.length}`, unit: "scenarios", tone: "lime" },
        ]}
      />

      {saved.length === 0 && (
        <EmptyState title="No saved scenarios yet">
          <p className="m-0 text-sm text-muted">Try a delay in the simulator, then save it to compare here.</p>
          <Link href={`/projects/${project.id}/simulator`} className={btn.dark}>
            <SimulatorIcon size={16} /> Open the simulator
          </Link>
        </EmptyState>
      )}

      <section aria-label="Scenarios" className="grid grid-cols-1 gap-4 md:grid-cols-2 2xl:grid-cols-4">
        {columns.map((c) => {
          const isBase = c.id === null;
          const t = TONES[c.tone];
          const chipText = c.r.deltaDays === 0 ? (isBase ? "On plan" : "Fully absorbed") : `+${c.r.deltaDays} days`;
          return (
            <article
              key={c.id ?? "baseline"}
              className={cx(
                "relative flex flex-col gap-4 overflow-hidden rounded-[24px] p-6 transition duration-300",
                isBase ? "tp-dots bg-ink text-white" : "border border-line bg-white hover:-translate-y-1 hover:shadow-[0_24px_50px_-16px_rgba(19,20,58,.18)]",
              )}
            >
              {!isBase && <span aria-hidden="true" className={cx("absolute inset-x-6 top-0 h-[3px] rounded-b-full", t.strip)} />}
              <div className="flex items-start justify-between gap-2">
                <h2 className="m-0 font-display text-lg leading-snug font-bold tracking-[-0.02em]">{c.name}</h2>
                <span className={cx("rounded-lg px-2 py-0.5 text-xs font-semibold whitespace-nowrap", isBase ? "bg-white/10 text-lime" : t.chip)}>{chipText}</span>
              </div>

              <div className="flex flex-col gap-0.5">
                <span className={cx("text-[13px]", isBase ? "text-on-ink" : "text-muted")}>Finish</span>
                <span className={cx("font-display text-[34px] leading-tight font-bold tracking-[-0.03em]", isBase && "text-lime")}>
                  {formatLong(finishDate(start, c.r.simulated.totalDays))}
                </span>
                <span className={cx("text-[13px]", isBase ? "text-on-ink" : "text-muted")}>
                  {c.r.simulated.totalDays} working days{!isBase && ` · ${c.r.absorbedDays} of ${c.r.totalDelay} days absorbed`}
                </span>
              </div>

              {!isBase && (
                <div className="flex flex-col gap-1.5">
                  <span className="text-[10px] font-bold tracking-[0.06em] text-subtle uppercase">Impact on launch</span>
                  <span className="h-1.5 rounded-full bg-panel">
                    <span className={cx("block h-full rounded-full", t.bar)} style={{ width: `${c.r.deltaDays === 0 ? 4 : (c.r.deltaDays / maxImpact) * 100}%` }} />
                  </span>
                </div>
              )}

              <div className="flex flex-col gap-2">
                <span className={cx("text-[10px] font-bold tracking-[0.06em] uppercase", isBase ? "text-on-ink" : "text-subtle")}>Delays</span>
                {Object.keys(c.delays).length === 0 ? (
                  <span className={cx("text-sm", isBase ? "text-on-ink" : "text-muted")}>None — the plan as written</span>
                ) : (
                  <div className="flex flex-wrap gap-1.5">
                    {Object.entries(c.delays).map(([tid, d]) => (
                      <span key={tid} className="flex items-center gap-1.5 rounded-lg bg-panel px-2 py-1 text-xs font-semibold">
                        {names.get(tid)} <DelayChip days={d} />
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex flex-col gap-2">
                <span className={cx("text-[10px] font-bold tracking-[0.06em] uppercase", isBase ? "text-on-ink" : "text-subtle")}>
                  Critical path{c.pathChanged && <span className="ml-1 rounded bg-crit-soft px-1 text-crit-ink normal-case">changed</span>}
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {c.r.simulated.criticalPath.map((tid) => (
                    <span
                      key={tid}
                      className={cx(
                        "rounded-lg px-2 py-0.5 text-xs",
                        isBase ? "bg-white/10 text-white" : "bg-crit-soft text-crit-ink",
                        c.r.newlyCritical.includes(tid) && "font-bold ring-1 ring-crit",
                      )}
                    >
                      {names.get(tid)}
                    </span>
                  ))}
                </div>
              </div>

              {c.id && (
                <div className="mt-auto flex gap-2 pt-1">
                  <Link href={`/projects/${project.id}/simulator?scenario=${c.id}`} className={cx(btn.dark, "h-10 flex-1")}>
                    Open in simulator
                  </Link>
                  <form action={deleteScenario.bind(null, project.id, c.id)}>
                    <button type="submit" aria-label={`Delete ${c.name}`} className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-line-3 bg-white text-crit-ink transition-colors hover:border-crit-soft hover:bg-crit-soft">
                      <TrashIcon size={16} />
                    </button>
                  </form>
                </div>
              )}
            </article>
          );
        })}
      </section>

      {columns.length > 1 && (
        <>
          <Card className="flex flex-col gap-5">
            <CardHead title="Side by side" sub="Every scenario measured against the baseline" />
            <div className="overflow-x-auto rounded-[18px] border border-line">
              <table className="w-full min-w-[720px] border-collapse text-sm">
                <thead>
                  <tr className="bg-panel-2 text-left">
                    <th scope="col" className="px-4 py-3 text-[10px] font-bold tracking-[0.06em] text-subtle uppercase">Metric</th>
                    {columns.map((c) => (
                      <th key={c.id ?? "b"} scope="col" className="px-4 py-3 text-xs font-bold text-ink">
                        <span className="flex items-center gap-2">
                          <span aria-hidden="true" className={cx("h-2.5 w-2.5 rounded-full", c.id ? TONES[c.tone].strip : "bg-ink")} />
                          {c.name}
                        </span>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  <Row label="Finish date" cells={columns.map((c) => formatLong(finishDate(start, c.r.simulated.totalDays)))} strong />
                  <Row label="Deadline impact" cells={columns.map((c) => (c.id ? (c.r.deltaDays ? `+${c.r.deltaDays} days` : "None") : "—"))} />
                  <Row label="Delay added / absorbed" cells={columns.map((c) => `${c.r.totalDelay} / ${c.r.absorbedDays}`)} />
                  <Row label="Critical tasks" cells={columns.map((c) => `${c.r.simulated.criticalPath.length} of ${tasks.length}${c.pathChanged ? " · path changed" : ""}`)} />
                  <Row label="Highest risk" cells={columns.map((c) => (c.top ? `${names.get(c.top.id)} · ${c.top.score}` : "—"))} />
                  <Row label="Tasks that move" cells={columns.map((c) => String(c.r.shifts.length))} />
                </tbody>
              </table>
            </div>
          </Card>

          <Card className="flex flex-col gap-5">
            <CardHead title="Finish shift by task" sub="Days each task ends later than in the baseline; darkest cell is the biggest shift" />
            <div className="overflow-x-auto">
              <table className="w-full border-separate border-spacing-1.5 text-xs" style={{ minWidth: 180 + tasks.length * 84 }}>
                <thead>
                  <tr>
                    <td />
                    {baseline.order.map((tid) => (
                      <th key={tid} scope="col" className="px-1 py-1.5 text-left text-[11px] font-semibold text-muted">{names.get(tid)}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {saved.map((c) => {
                    const shift = new Map(c.r.shifts.map((s) => [s.id, s.finishShift]));
                    const max = Math.max(1, ...c.r.shifts.map((s) => s.finishShift));
                    return (
                      <tr key={c.id}>
                        <th scope="row" className="px-1 py-2.5 text-left text-sm font-semibold">{c.name}</th>
                        {baseline.order.map((tid) => {
                          const v = shift.get(tid) ?? 0;
                          const cls = v === 0 ? "bg-panel-2 text-subtle" : v === max ? "bg-crit-strong font-bold text-white" : "bg-crit-soft font-bold text-crit-ink";
                          return (
                            <td key={tid} className={cx("rounded-[12px] p-3 text-center font-display text-sm", cls)}>
                              {v ? `+${v}` : "0"}
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>
        </>
      )}
    </>
  );
}

function Row({ label, cells, strong }: { label: string; cells: string[]; strong?: boolean }) {
  return (
    <tr className="border-t border-line transition-colors hover:bg-panel-2">
      <th scope="row" className="px-4 py-3 text-left font-semibold">{label}</th>
      {cells.map((c, i) => (
        <td key={i} className={cx("px-4 py-3", strong ? "font-display font-bold text-ink" : "text-body")}>{c}</td>
      ))}
    </tr>
  );
}
