import Link from "next/link";
import { Gantt, GanttLegend } from "@/components/gantt";
import { SimulatorIcon } from "@/components/icons";
import { Card, CardHead, cx, EmptyState, ProjectHero, SlackChip } from "@/components/ui";
import { getProject, requireUser, toEngine } from "@/lib/dal";
import { computeSchedule, finishDate, formatLong } from "@/lib/engine";

// Reads the session on every request, so navigation waits on the server.
export const instant = false;

export const metadata = { title: "Timeline" };

export default async function TimelinePage({ params }: PageProps<"/projects/[id]/timeline">) {
  const { id } = await params;
  const user = await requireUser();
  const project = await getProject(user.id, id);
  const { tasks, deps } = toEngine(project);
  const schedule = computeSchedule(tasks, deps);
  const byId = new Map(tasks.map((t) => [t.id, t]));
  const rows = schedule.order.map((tid) => {
    const t = byId.get(tid)!;
    return { id: tid, name: t.name, meta: `${t.team} · ${t.duration} days` };
  });
  const withSlack = tasks.filter((t) => schedule.tasks[t.id].slack > 0);
  const maxSlack = withSlack.reduce((m, t) => Math.max(m, schedule.tasks[t.id].slack), 0);
  const finish = tasks.length ? formatLong(finishDate(project.startDate, schedule.totalDays)) : "";

  return (
    <>
      <ProjectHero
        crumb={<>Projects / {project.name}</>}
        title="The path that sets the date."
        subtitle="Red bars have zero slack. Striped tails show how long a task can slip before anything moves."
        actions={
          tasks.length > 0 && (
            <Link href={`/projects/${project.id}/simulator`} className="inline-flex h-11 items-center gap-2 rounded-xl bg-lime px-5 text-sm font-bold text-ink no-underline transition hover:-translate-y-0.5">
              <SimulatorIcon size={16} /> Test a delay
            </Link>
          )
        }
        stats={
          tasks.length
            ? [
                { label: "Finish", value: finish.split(", ")[1], unit: finish.split(", ")[0] },
                { label: "Duration", value: schedule.totalDays, unit: "working days", tone: "white" },
                { label: "Critical tasks", value: schedule.criticalPath.length, unit: `of ${tasks.length}`, tone: "crit" },
                { label: "Largest buffer", value: maxSlack, unit: "days of slack" },
              ]
            : undefined
        }
      />

      {tasks.length === 0 ? (
        <EmptyState title="Nothing to schedule yet">
          <p className="m-0 text-sm text-muted">Add tasks on the Plan page to see the timeline.</p>
          <Link href={`/projects/${project.id}`} className="text-sm font-semibold text-link">Go to Plan →</Link>
        </EmptyState>
      ) : (
        <>
          <Card className="flex flex-col gap-5">
            <CardHead title="Gantt view" sub={`${tasks.length} tasks in dependency order · weekends skipped`}>
              <GanttLegend />
            </CardHead>
            <div className="overflow-x-auto">
              <Gantt rows={rows} schedule={schedule} start={project.startDate} />
            </div>
          </Card>

          <Card className="flex flex-col gap-5">
            <CardHead title="How the dates are calculated" sub="Forward pass → earliest dates · Backward pass → latest dates · Slack = late start − early start" />
            <div className="overflow-x-auto rounded-[18px] border border-line">
              <table className="w-full min-w-[760px] border-collapse text-sm">
                <thead>
                  <tr className="bg-panel-2 text-left">
                    {["Task", "Duration", "Early start", "Early finish", "Late start", "Late finish", "Slack"].map((h) => (
                      <th key={h} scope="col" className="px-4 py-3 text-[10px] font-bold tracking-[0.06em] text-subtle uppercase">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {schedule.order.map((tid) => {
                    const s = schedule.tasks[tid];
                    return (
                      <tr key={tid} className="border-t border-line transition-colors hover:bg-panel-2">
                        <th scope="row" className="px-4 py-3 text-left font-semibold">
                          <span className="flex items-center gap-2.5">
                            <span aria-hidden="true" className={cx("h-2.5 w-2.5 shrink-0 rounded-full", s.critical ? "bg-crit" : "bg-violet")} />
                            {byId.get(tid)!.name}
                          </span>
                        </th>
                        <td className="px-4 py-3 font-display font-bold">{s.duration}d</td>
                        <td className="px-4 py-3 text-body">Day {s.es}</td>
                        <td className="px-4 py-3 text-body">Day {s.ef}</td>
                        <td className="px-4 py-3 text-body">Day {s.ls}</td>
                        <td className="px-4 py-3 text-body">Day {s.lf}</td>
                        <td className="px-4 py-3"><SlackChip slack={s.slack} /></td>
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
