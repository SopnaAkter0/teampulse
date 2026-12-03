import Link from "next/link";
import { deleteScenario } from "@/app/actions/projects";
import { PlusIcon, TrashIcon } from "@/components/icons";
import { btn, Card, DelayChip, EmptyState, PageHeader } from "@/components/ui";
import { getProject, requireUser, scenarioDelays, toEngine } from "@/lib/dal";
import { computeSchedule, finishDate, formatLong, scoreRisks, simulate } from "@/lib/engine";

// Reads the session on every request, so navigation waits on the server.
export const instant = false;

export const metadata = { title: "Scenarios" };

export default async function ScenariosPage({ params }: PageProps<"/projects/[id]/scenarios">) {
  const { id } = await params;
  const user = await requireUser();
  const project = await getProject(user.id, id);
  const { tasks, deps } = toEngine(project);
  const names = new Map(tasks.map((t) => [t.id, t.name]));
  const start = project.startDate;

  const newButton = (
    <Link href={`/projects/${project.id}/simulator`} className={btn.dark}>
      <PlusIcon size={16} />
      New scenario
    </Link>
  );

  if (tasks.length === 0) {
    return (
      <>
        <PageHeader eyebrow={`Projects / ${project.name}`} title="Compare the futures." />
        <EmptyState title="Add tasks first">
          <p className="m-0 text-sm text-muted">Scenarios compare delays against your plan.</p>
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
    return { ...c, r, top, pathChanged };
  });

  return (
    <>
      <PageHeader
        eyebrow={`Projects / ${project.name}`}
        title="Compare the futures."
        subtitle="Each scenario stores only its delays, so it stays in step when the plan changes."
        actions={newButton}
      />

      {project.scenarios.length === 0 && (
        <EmptyState title="No saved scenarios yet">
          <p className="m-0 text-sm text-muted">Try a delay in the simulator, then save it to compare here.</p>
          {newButton}
        </EmptyState>
      )}

      <section aria-label="Scenarios" className="grid grid-cols-[repeat(auto-fit,minmax(260px,1fr))] gap-[18px]">
        {columns.map((c) => {
          const tone =
            c.r.deltaDays === 0
              ? { cls: "bg-lime-soft text-lime-ink", text: c.id ? "Fully absorbed" : "On plan" }
              : c.r.absorbedDays > 0
                ? { cls: "bg-warn-soft text-warn-ink", text: `+${c.r.deltaDays} days` }
                : { cls: "bg-crit-soft text-crit-ink", text: `+${c.r.deltaDays} days` };
          return (
            <Card key={c.id ?? "baseline"} className="flex flex-col gap-4 p-[22px]">
              <div className="flex items-start justify-between gap-2">
                <h2 className="m-0 text-[17px] font-bold">{c.name}</h2>
                <span className={`whitespace-nowrap rounded-lg px-2 py-0.5 text-xs font-semibold ${tone.cls}`}>{tone.text}</span>
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="text-[13px] text-muted">Finish</span>
                <span className="text-[34px] font-extrabold tracking-tight">{formatLong(finishDate(start, c.r.simulated.totalDays))}</span>
                <span className="text-[13px] text-muted">
                  {c.r.simulated.totalDays} working days
                  {c.id ? ` · ${c.r.absorbedDays} of ${c.r.totalDelay} days absorbed` : ""}
                </span>
              </div>
              <div className="flex flex-col gap-2">
                <span className="text-xs font-semibold text-muted">Delays</span>
                {Object.keys(c.delays).length === 0 ? (
                  <span className="text-sm text-muted">None</span>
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
                <span className="text-xs font-semibold text-muted">Critical path{c.pathChanged ? " · changed" : ""}</span>
                <div className="flex flex-wrap gap-1.5">
                  {c.r.simulated.criticalPath.map((tid) => (
                    <span
                      key={tid}
                      className={`rounded-lg bg-crit-soft px-2 py-0.5 text-xs text-crit-ink ${c.r.newlyCritical.includes(tid) ? "font-bold" : ""}`}
                    >
                      {names.get(tid)}
                    </span>
                  ))}
                </div>
              </div>
              {c.id && (
                <div className="mt-auto flex gap-2 pt-1">
                  <Link href={`/projects/${project.id}/simulator?scenario=${c.id}`} className={`${btn.outline} h-10 flex-1`}>
                    Open in simulator
                  </Link>
                  <form action={deleteScenario.bind(null, project.id, c.id)}>
                    <button type="submit" aria-label={`Delete ${c.name}`} className={`${btn.outline} h-10 w-10 px-0 text-crit-ink`}>
                      <TrashIcon size={16} />
                    </button>
                  </form>
                </div>
              )}
            </Card>
          );
        })}
      </section>

      {columns.length > 1 && (
        <>
          <Card className="flex flex-col gap-3.5 p-[22px]">
            <h2 className="m-0 text-lg font-bold">Side by side</h2>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] border-collapse text-sm">
                <thead>
                  <tr className="text-left text-xs text-muted">
                    <th scope="col" className="px-3 py-2.5 font-semibold">Metric</th>
                    {columns.map((c) => (
                      <th key={c.id ?? "b"} scope="col" className="px-3 py-2.5 font-semibold">{c.name}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  <Row label="Finish date" cells={columns.map((c) => formatLong(finishDate(start, c.r.simulated.totalDays)))} />
                  <Row label="Deadline impact" cells={columns.map((c) => (c.id ? (c.r.deltaDays ? `+${c.r.deltaDays} days` : "None") : "—"))} />
                  <Row label="Delay added / absorbed" cells={columns.map((c) => `${c.r.totalDelay} / ${c.r.absorbedDays}`)} />
                  <Row
                    label="Critical tasks"
                    cells={columns.map((c) => `${c.r.simulated.criticalPath.length} of ${tasks.length}${c.pathChanged ? " · path changed" : ""}`)}
                  />
                  <Row label="Highest risk" cells={columns.map((c) => (c.top ? `${names.get(c.top.id)} · ${c.top.score}` : "—"))} />
                  <Row label="Tasks that move" cells={columns.map((c) => String(c.r.shifts.length))} />
                </tbody>
              </table>
            </div>
          </Card>

          <Card className="flex flex-col gap-3.5 p-[22px]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="m-0 text-lg font-bold">Finish shift by task</h2>
              <span className="text-[13px] text-muted">Days each task ends later than in the baseline</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full border-separate border-spacing-1.5 text-xs" style={{ minWidth: 180 + tasks.length * 84 }}>
                <thead>
                  <tr>
                    <td />
                    {baseline.order.map((tid) => (
                      <th key={tid} scope="col" className="px-1 py-1.5 text-left font-semibold text-muted">{names.get(tid)}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {columns.slice(1).map((c) => {
                    const shift = new Map(c.r.shifts.map((s) => [s.id, s.finishShift]));
                    const max = Math.max(1, ...c.r.shifts.map((s) => s.finishShift));
                    return (
                      <tr key={c.id}>
                        <th scope="row" className="px-1 py-2.5 text-left text-sm font-semibold">{c.name}</th>
                        {baseline.order.map((tid) => {
                          const v = shift.get(tid) ?? 0;
                          const cls =
                            v === 0
                              ? "bg-panel text-muted"
                              : v === max
                                ? "bg-crit-strong font-bold text-white"
                                : "bg-crit-soft font-bold text-crit-ink";
                          return (
                            <td key={tid} className={`rounded-[10px] p-2.5 text-center ${cls}`}>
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

function Row({ label, cells }: { label: string; cells: string[] }) {
  return (
    <tr className="border-t border-[#F0F0F8]">
      <th scope="row" className="p-3 text-left font-semibold">{label}</th>
      {cells.map((c, i) => (
        <td key={i} className="p-3">{c}</td>
      ))}
    </tr>
  );
}
