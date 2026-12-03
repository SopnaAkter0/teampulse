import { Gantt, GanttLegend } from "@/components/gantt";
import { Card, EmptyState, PageHeader, SlackChip } from "@/components/ui";
import { getProject, requireUser, toEngine } from "@/lib/dal";
import { computeSchedule } from "@/lib/engine";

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

  return (
    <>
      <PageHeader
        eyebrow={`Projects / ${project.name}`}
        title="The path that sets the date."
        subtitle="Red bars have zero slack. Green tails show how long a task can slip before anything moves."
        actions={<GanttLegend />}
      />

      {tasks.length === 0 ? (
        <EmptyState title="Nothing to schedule yet">
          <p className="m-0 text-sm text-muted">Add tasks on the Plan page to see the timeline.</p>
        </EmptyState>
      ) : (
        <>
          <Card className="overflow-x-auto p-[22px]">
            <Gantt rows={rows} schedule={schedule} start={project.startDate} />
          </Card>

          <Card className="flex flex-col gap-3.5 p-[22px]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="m-0 text-lg font-bold">How the dates are calculated</h2>
              <span className="text-[13px] text-muted">
                Forward pass → earliest dates · Backward pass → latest dates · Slack = late start − early start
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] border-collapse text-sm">
                <thead>
                  <tr className="text-left text-xs text-muted">
                    {["Task", "Duration", "Early start", "Early finish", "Late start", "Late finish", "Slack"].map((h) => (
                      <th key={h} scope="col" className="px-3 py-2.5 font-semibold">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {schedule.order.map((tid) => {
                    const s = schedule.tasks[tid];
                    return (
                      <tr key={tid} className="border-t border-[#F0F0F8]">
                        <th scope="row" className="px-3 py-2.5 text-left font-semibold">{byId.get(tid)!.name}</th>
                        <td className="px-3 py-2.5">{s.duration}d</td>
                        <td className="px-3 py-2.5">Day {s.es}</td>
                        <td className="px-3 py-2.5">Day {s.ef}</td>
                        <td className="px-3 py-2.5">Day {s.ls}</td>
                        <td className="px-3 py-2.5">Day {s.lf}</td>
                        <td className="px-3 py-2.5"><SlackChip slack={s.slack} /></td>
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
