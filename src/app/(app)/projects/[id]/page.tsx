import { deleteTask, removeDependency } from "@/app/actions/projects";
import { AddDependencyForm, AddTaskForm, EditTaskForm, ProjectSettings } from "@/components/forms/plan-forms";
import { MoreIcon, PlusIcon, TrashIcon, XIcon } from "@/components/icons";
import { EmptyState, PageHeader, SlackChip, TeamTag } from "@/components/ui";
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
      <PageHeader
        eyebrow={`Projects / ${project.name}`}
        title="Plan the work. Wire the order."
        subtitle="Tasks are grouped by dependency level: each column can start only after the one before it."
        actions={
          <ProjectSettings
            projectId={project.id}
            name={project.name}
            startDate={toDateInput(project.startDate)}
          />
        }
      />

      <div className="flex flex-wrap gap-2.5 text-[13px]">
        <span className="rounded-xl border border-line bg-white px-3.5 py-2"><b>{tasks.length}</b> tasks</span>
        <span className="rounded-xl border border-line bg-white px-3.5 py-2"><b>{deps.length}</b> dependencies</span>
        <span className="rounded-xl border border-line bg-white px-3.5 py-2">Start <b>{formatLong(project.startDate)}</b></span>
        {tasks.length > 0 && (
          <span className="rounded-xl bg-ink px-3.5 py-2 text-white">
            Finish <b className="text-lime">{formatLong(finishDate(project.startDate, schedule.totalDays))}</b> · {schedule.totalDays} working days
          </span>
        )}
        <span className="flex items-center gap-2 px-1 py-2 text-muted">
          <span className="h-3 w-3 rounded bg-crit" />
          Critical path
        </span>
      </div>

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
                <section key={i} aria-label={`Level ${i + 1}`} className="flex flex-col gap-3 rounded-[20px] bg-column p-3.5">
                  <div className="flex items-center justify-between px-1 pt-1">
                    <span className="text-[15px] font-bold">Level {i + 1}</span>
                    <span className="rounded-lg bg-white px-2 py-0.5 text-xs font-semibold">{col.length}</span>
                  </div>
                  {col.map((task) => {
                    const s = schedule.tasks[task.id];
                    const incoming = project.dependencies.filter((d) => d.successorId === task.id);
                    return (
                      <article
                        key={task.id}
                        className="flex flex-col gap-2.5 rounded-2xl border border-line bg-white p-3.5"
                        style={{ boxShadow: s.critical ? "inset 3px 0 0 #F25C6E" : undefined }}
                      >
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
                        <span className="text-xs text-muted">
                          {task.duration}d · {formatRange(project.startDate, s.es, s.ef)}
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

        <div className="flex flex-[1_1_300px] flex-col gap-5">
          <section aria-labelledby="add-task" className="flex flex-col gap-4 rounded-[22px] border border-line bg-white p-[22px]">
            <h2 id="add-task" className="m-0 flex items-center gap-2 text-lg font-bold">
              <PlusIcon size={16} />
              Add task
            </h2>
            <AddTaskForm projectId={project.id} tasks={taskOptions} />
          </section>
          {tasks.length >= 2 && (
            <section aria-labelledby="add-link" className="flex flex-col gap-4 rounded-[22px] border border-line bg-white p-[22px]">
              <h2 id="add-link" className="m-0 text-lg font-bold">Link two tasks</h2>
              <AddDependencyForm projectId={project.id} tasks={taskOptions} />
            </section>
          )}
        </div>
      </div>
    </>
  );
}
