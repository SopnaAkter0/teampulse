import Link from "next/link";
import { createDemo } from "@/app/actions/projects";
import { NewProjectForm } from "@/components/forms/new-project-form";
import { ArrowRightIcon } from "@/components/icons";
import { btn, Card, EmptyState, ProgressRing, RiskChip } from "@/components/ui";
import { listProjects, requireUser, scenarioDelays, toEngine } from "@/lib/dal";
import { computeSchedule, finishDate, formatLong, formatRange, scoreRisks, simulate, workingDayDate } from "@/lib/engine";

// Reads the session on every request, so navigation waits on the server.
export const instant = false;

export const metadata = { title: "Dashboard" };

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
}

export default async function DashboardPage() {
  const user = await requireUser();
  const projects = await listProjects(user.id);

  const summaries = projects.map((p) => {
    const { tasks, deps } = toEngine(p);
    const schedule = computeSchedule(tasks, deps);
    return { project: p, tasks, deps, schedule };
  });
  const focus = summaries.find((s) => s.tasks.length > 0) ?? null;

  return (
    <>
      <header className="flex flex-col gap-2.5">
        <span className="text-sm text-muted">
          {greeting()}, {user.name.split(" ")[0]}
        </span>
        <h1 className="m-0 text-4xl font-extrabold leading-[1.02] tracking-[-0.035em] md:text-[52px]">
          See the deadline before it slips.
        </h1>
        <p className="m-0 text-[17px] text-muted">Map dependencies. Find the critical path. Test every what-if.</p>
      </header>

      <section aria-label="Projects" className="grid grid-cols-[repeat(auto-fit,minmax(260px,1fr))] gap-[18px]">
        {summaries.map(({ project, tasks, schedule }) => {
          const crit = schedule.criticalPath.length;
          const pct = tasks.length ? (crit / tasks.length) * 100 : 0;
          return (
            <Link
              key={project.id}
              href={`/projects/${project.id}`}
              className="flex items-center gap-5 rounded-[22px] border border-line bg-white p-[22px] text-ink no-underline hover:border-line-3"
            >
              <ProgressRing percent={pct} label="critical" />
              <div className="flex min-w-0 flex-col gap-1.5">
                <span className="truncate text-base font-bold">{project.name}</span>
                <span className="text-[13px] text-muted">
                  {tasks.length ? `${crit} of ${tasks.length} tasks on critical path` : "No tasks yet"}
                </span>
                {tasks.length > 0 && (
                  <span className="text-[13px] font-semibold text-lime-ink">
                    Finish {formatLong(finishDate(project.startDate, schedule.totalDays))} · {schedule.totalDays} days
                  </span>
                )}
              </div>
            </Link>
          );
        })}
        <Card className="flex flex-col gap-3 p-[22px]">
          <span className="text-base font-bold">New project</span>
          <NewProjectForm />
        </Card>
      </section>

      {!focus && (
        <EmptyState title="Add tasks to see your critical path">
          <p className="m-0 max-w-md text-sm text-muted">
            Create a project and add a few tasks, or load the demo project to explore the simulator.
          </p>
          <form action={createDemo}>
            <button type="submit" className={btn.dark}>
              Load demo project
            </button>
          </form>
        </EmptyState>
      )}

      {focus && <FocusPanels {...focus} />}
    </>
  );
}

function FocusPanels({
  project,
  tasks,
  deps,
  schedule,
}: {
  project: Awaited<ReturnType<typeof listProjects>>[number];
  tasks: ReturnType<typeof toEngine>["tasks"];
  deps: ReturnType<typeof toEngine>["deps"];
  schedule: ReturnType<typeof computeSchedule>;
}) {
  const names = new Map(tasks.map((t) => [t.id, t.name]));
  const risks = scoreRisks(tasks, deps, schedule);
  const topRisks = Object.values(risks).sort((a, b) => b.score - a.score).slice(0, 4);
  const withSlack = tasks.filter((t) => schedule.tasks[t.id].slack > 0);
  const biggest = withSlack.sort((a, b) => schedule.tasks[b.id].slack - schedule.tasks[a.id].slack)[0];
  const start = project.startDate;

  const keyDates = [
    { label: "Kickoff", date: formatLong(workingDayDate(start, 0)), dot: "bg-[#7BC21E]" },
    ...schedule.criticalPath
      .slice(1, -1)
      .filter((_, i, arr) => i === 0 || i === Math.floor(arr.length / 2) || i === arr.length - 1)
      .map((id) => ({
        label: `${names.get(id)} starts`,
        date: formatLong(workingDayDate(start, schedule.tasks[id].es)),
        dot: "bg-[#7C6CF2]",
      })),
    { label: "Finish", date: formatLong(finishDate(start, schedule.totalDays)), dot: "bg-ink" },
  ];

  return (
    <section className="grid grid-cols-1 gap-[18px] xl:grid-cols-3">
      <Card className="flex min-w-0 flex-col gap-5 xl:col-span-2">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-col gap-1">
            <h2 className="m-0 text-lg font-bold">Critical path</h2>
            <span className="text-[13px] text-muted">{project.name} · any delay here moves the deadline</span>
          </div>
          <Link href={`/projects/${project.id}/simulator`} className={btn.dark}>
            Run what-if
          </Link>
        </div>
        <ol className="m-0 flex list-none flex-wrap items-center gap-2.5 p-0">
          {schedule.criticalPath.map((id, i) => {
            const s = schedule.tasks[id];
            const last = i === schedule.criticalPath.length - 1;
            return (
              <li key={id} className="flex items-center gap-2.5">
                <div className={last ? "flex flex-col gap-0.5 rounded-xl bg-ink px-3.5 py-2.5 text-lime" : "flex flex-col gap-0.5 rounded-xl bg-crit-soft px-3.5 py-2.5 text-crit-ink"}>
                  <span className="text-sm font-bold">{names.get(id)}</span>
                  <span className={last ? "text-xs text-white" : "text-xs"}>
                    {s.duration}d · {formatRange(start, s.es, s.ef)}
                  </span>
                </div>
                {!last && <ArrowRightIcon className="text-[#8B8DA8]" />}
              </li>
            );
          })}
        </ol>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <Stat label="Project duration" value={`${schedule.totalDays} days`} />
          <Stat label="Tasks with slack" value={`${withSlack.length} of ${tasks.length}`} />
          <Stat
            label="Largest buffer"
            value={biggest ? `${schedule.tasks[biggest.id].slack} days` : "None"}
            note={biggest?.name}
          />
        </div>
      </Card>

      <Card className="flex flex-col gap-3.5">
        <div className="flex items-center justify-between">
          <h2 className="m-0 text-lg font-bold">Top risks</h2>
          <span className="text-xs text-muted">score 0–100</span>
        </div>
        {topRisks.map((r) => (
          <div key={r.id} className="flex items-center justify-between gap-3 rounded-[14px] bg-panel-2 px-3.5 py-3">
            <div className="flex min-w-0 flex-col gap-1">
              <span className="truncate text-sm font-semibold">{names.get(r.id)}</span>
              <span className="text-xs text-muted">{r.reason}</span>
            </div>
            <RiskChip level={r.level} score={r.score} />
          </div>
        ))}
      </Card>

      <Card className="flex flex-col gap-4">
        <h2 className="m-0 text-lg font-bold">Key dates</h2>
        {keyDates.map((k) => (
          <div key={k.label} className="flex items-start gap-3">
            <span className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${k.dot}`} />
            <div className="flex flex-col gap-0.5">
              <span className="text-sm font-semibold">{k.label}</span>
              <span className="text-[13px] text-muted">{k.date}</span>
            </div>
          </div>
        ))}
      </Card>

      <Card className="flex min-w-0 flex-col gap-3.5 xl:col-span-2">
        <div className="flex items-center justify-between">
          <h2 className="m-0 text-lg font-bold">Saved scenarios</h2>
          <Link href={`/projects/${project.id}/scenarios`} className="text-sm font-semibold text-link hover:text-link-hover">
            Compare all
          </Link>
        </div>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(180px,1fr))] gap-3">
          <ScenarioTile name="Baseline" date={formatLong(finishDate(start, schedule.totalDays)).split(", ")[1]} tone="ok" note="On plan" />
          {project.scenarios.slice(0, 3).map((sc) => {
            const r = simulate(tasks, deps, scenarioDelays(sc));
            return (
              <ScenarioTile
                key={sc.id}
                name={sc.name}
                date={formatLong(finishDate(start, r.simulated.totalDays)).split(", ")[1]}
                tone={r.deltaDays === 0 ? "ok" : r.absorbedDays > 0 ? "warn" : "bad"}
                note={
                  r.deltaDays === 0
                    ? "Fully absorbed"
                    : `+${r.deltaDays} days${r.absorbedDays ? ` · ${r.absorbedDays} absorbed` : ""}`
                }
              />
            );
          })}
        </div>
      </Card>
    </section>
  );
}

function Stat({ label, value, note }: { label: string; value: string; note?: string }) {
  return (
    <div className="flex flex-col gap-1 rounded-2xl bg-panel p-4">
      <span className="text-xs text-muted">{label}</span>
      <span className="text-2xl font-extrabold tracking-tight">{value}</span>
      {note && <span className="text-xs text-muted">{note}</span>}
    </div>
  );
}

function ScenarioTile({ name, date, note, tone }: { name: string; date: string; note: string; tone: "ok" | "warn" | "bad" }) {
  const chip = { ok: "bg-lime-soft text-lime-ink", warn: "bg-warn-soft text-warn-ink", bad: "bg-crit-soft text-crit-ink" }[tone];
  return (
    <div className="flex flex-col gap-1.5 rounded-2xl border border-line p-4">
      <span className="text-sm font-semibold">{name}</span>
      <span className="text-[22px] font-extrabold">{date}</span>
      <span className={`self-start rounded-lg px-2 py-0.5 text-xs font-semibold ${chip}`}>{note}</span>
    </div>
  );
}
