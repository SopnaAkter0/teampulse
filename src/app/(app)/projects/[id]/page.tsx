import { deleteTask, removeDependency } from "@/app/actions/projects";
import { AddDependencyForm, AddTaskForm, EditTaskForm, ProjectSettings } from "@/components/forms/plan-forms";
import { MoreIcon, PlusIcon, SimulatorIcon, TrashIcon, XIcon } from "@/components/icons";
import Link from "next/link";
import { cx, EmptyState, ProjectHero, SlackChip, TeamTag } from "@/components/ui";
import { getProject, requireUser, toEngine } from "@/lib/dal";
import { computeSchedule, finishDate, formatLong, formatRange, toDateInput } from "@/lib/engine";

// Reads the session on every request, so navigation waits on the server.
export const instant = false;

export const metadata = { title: "Plan" };

export default async function PlanPage({ params }: PageProps<"/projects/[id]">) {
  const { id } = await params;
  const user = await requireUser();
  const project = await getProject(user.id, id);
  const { tasks, deps } = toEngine(project);
  const schedule = computeSchedule(tasks, deps);
  const names = new Map(tasks.map((t) => [t.id, t.name]));
  const levelCount = tasks.length ? Math.max(...tasks.map((t) => schedule.tasks[t.id].level)) + 1 : 0;
  const levels = Array.from({ length: levelCount }, (_, i) =>
    project.tasks.filter((t) => schedule.tasks[t.id].level === i),
  );
  const taskOptions = project.tasks.map((t) => ({ id: t.id, name: t.name }));

  return (
    <>
      <ProjectHero
        crumb={<>Projects / {project.name}</>}
        title="Plan the work. Wire the order."
        subtitle="Tasks are grouped by dependency level: each column can start only after the one before it."
        actions={
          <>
            <ProjectSettings projectId={project.id} name={project.name} startDate={toDateInput(project.startDate)} />
            {tasks.length > 0 && (
              <Link href={`/projects/${project.id}/simulator`} className="inline-flex h-11 items-center gap-2 rounded-xl bg-lime px-5 text-sm font-bold text-ink no-underline transition hover:-translate-y-0.5">
                <SimulatorIcon size={16} /> Run what-if
              </Link>
            )}
          </>
        }
        stats={[
          { label: "Tasks", value: tasks.length, unit: `${levelCount} levels` },
          { label: "Dependencies", value: deps.length, unit: "links" },
          { label: "Start", value: formatLong(project.startDate).split(", ")[1] ?? formatLong(project.startDate), unit: formatLong(project.startDate).split(", ")[0], tone: "white" },
          tasks.length > 0
            ? { label: "Finish", value: formatLong(finishDate(project.startDate, schedule.totalDays)).split(", ")[1], unit: `${schedule.totalDays} working days` }
            : { label: "Finish", value: "—", unit: "add tasks", tone: "white" },
        ]}
      />

      <div className="flex flex-wrap items-start gap-5">
        <div className="min-w-0 flex-[999_1_640px] overflow-x-auto pb-2">
          {levels.length === 0 ? (
            <EmptyState title="No tasks yet">
              <p className="m-0 text-sm text-muted">Add your first task with the form on the right.</p>
            </EmptyState>
          ) : (
            <div
              className="grid gap-3.5"
              style={{ gridTemplateColumns: `repeat(${levels.length}, minmax(200px, 1fr))`, minWidth: levels.length * 214 }}
            >
              {levels.map((col, i) => (
                <section key={i} aria-label={`Level ${i + 1}`} className="flex flex-col gap-3 rounded-[22px] border border-line bg-white/60 p-3">
                  <div className="flex items-center justify-between gap-2 px-1 pt-1">
                    <span className="flex items-center gap-2 font-display text-[15px] font-bold tracking-[-0.01em]">
                      <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-ink font-sans text-xs font-bold text-lime">{i + 1}</span>
                      Level {i + 1}
                    </span>
                    <span className="rounded-full bg-panel px-2.5 py-0.5 text-xs font-semibold text-body">{col.length} {col.length === 1 ? "task" : "tasks"}</span>
                  </div>
                  {col.map((task) => {
                    const s = schedule.tasks[task.id];
                    const incoming = project.dependencies.filter((d) => d.successorId === task.id);
                    return (
                      <article
                        key={task.id}
                        className={cx(
                          "relative flex flex-col gap-2.5 overflow-visible rounded-[18px] border bg-white p-4 pt-[18px] transition hover:-translate-y-0.5 hover:shadow-[0_16px_32px_-16px_rgba(19,20,58,.25)]",
                          s.critical ? "border-crit/30" : "border-line",
                        )}
                      >
                        <span aria-hidden="true" className={cx("absolute inset-x-4 top-0 h-[3px] rounded-b-full", s.critical ? "bg-crit" : "bg-violet")} />
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="m-0 text-sm font-semibold leading-snug">{task.name}</h3>
                          <details className="relative">
                            <summary className="flex h-7 w-7 cursor-pointer list-none items-center justify-center rounded-lg text-subtle hover:bg-panel [&::-webkit-details-marker]:hidden" aria-label={`Options for ${task.name}`}>
                              <MoreIcon />
                            </summary>
                            <div className="absolute right-0 z-10 mt-1 flex w-64 flex-col gap-3 rounded-2xl border border-line bg-white p-4 shadow-[0_12px_30px_rgba(19,20,58,.14)]">
                              <EditTaskForm
                                projectId={project.id}
                                task={{ id: task.id, name: task.name, team: task.team, duration: task.duration, uncertainty: task.uncertainty }}
                              />
                              <form action={deleteTask.bind(null, project.id, task.id)}>
                                <button type="submit" className="flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-crit-soft bg-white text-sm font-semibold text-crit-ink hover:bg-crit-soft">
                                  <TrashIcon size={16} />
                                  Delete task
                                </button>
                              </form>
                            </div>
                          </details>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          <TeamTag team={task.team} />
                          <SlackChip slack={s.slack} />
                        </div>
                        <span className="flex items-center justify-between text-xs text-muted">
                          <span>{formatRange(project.startDate, s.es, s.ef)}</span>
                          <b className="font-display text-sm text-ink">{task.duration}d</b>
                        </span>
                        <div className="flex flex-wrap items-center gap-1.5 border-t border-dashed border-[#E4E5F4] pt-2 text-xs text-muted">
                          {incoming.length === 0 ? (
                            <span>No dependencies · starts day 1</span>
                          ) : (
                            <>
                              <span>After</span>
                              {incoming.map((d) => (
                                <form key={d.id} action={removeDependency.bind(null, project.id, d.id)} className="inline-flex">
                                  <button
                                    type="submit"
                                    title={`Remove link from ${names.get(d.predecessorId)}`}
                                    className="inline-flex cursor-pointer items-center gap-1 rounded-md border-0 bg-panel px-1.5 py-0.5 text-xs text-body hover:bg-crit-soft hover:text-crit-ink"
                                  >
                                    {names.get(d.predecessorId)}
                                    <XIcon size={11} />
                                  </button>
                                </form>
                              ))}
                            </>
                          )}
                        </div>
                      </article>
                    );
                  })}
                </section>
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-[1_1_300px] flex-col gap-5 lg:sticky lg:top-3.5">
          <section aria-labelledby="add-task" className="flex flex-col gap-4 rounded-[24px] border border-line bg-white p-6">
            <h2 id="add-task" className="m-0 flex items-center gap-2.5 font-display text-xl font-bold tracking-[-0.02em]">
              <span className="flex h-8 w-8 items-center justify-center rounded-[10px] bg-lime text-ink"><PlusIcon size={16} /></span>
              Add task
            </h2>
            <AddTaskForm projectId={project.id} tasks={taskOptions} />
          </section>
          {tasks.length >= 2 && (
            <section aria-labelledby="add-link" className="flex flex-col gap-4 rounded-[24px] border border-line bg-white p-6">
              <h2 id="add-link" className="m-0 font-display text-xl font-bold tracking-[-0.02em]">Link two tasks</h2>
              <AddDependencyForm projectId={project.id} tasks={taskOptions} />
            </section>
          )}
        </div>
      </div>
    </>
  );
}
