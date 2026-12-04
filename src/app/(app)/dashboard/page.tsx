import Link from "next/link";
import type { ReactNode } from "react";
import { createDemo } from "@/app/actions/projects";
import { NewProjectForm } from "@/components/forms/new-project-form";
import { ArrowRightIcon, PlanIcon, SimulatorIcon } from "@/components/icons";
import { btn, cx, ProgressRing, RiskChip } from "@/components/ui";
import { listProjects, requireUser, scenarioDelays, toEngine } from "@/lib/dal";
import { computeSchedule, finishDate, formatLong, formatRange, scoreRisks, simulate, workingDayDate } from "@/lib/engine";

// Reads the session on every request, so navigation waits on the server.
export const instant = false;

export const metadata = { title: "Dashboard" };

type Project = Awaited<ReturnType<typeof listProjects>>[number];
type Engine = ReturnType<typeof toEngine>;
type Sched = ReturnType<typeof computeSchedule>;

const card = "rounded-[24px] border border-line bg-white p-6";
const h2 = "m-0 font-display text-xl font-bold tracking-[-0.02em]";
const RISK_BAR = { HIGH: "bg-crit", MEDIUM: "bg-[#F5B83D]", LOW: "bg-[#3FA672]" } as const;

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
}

export default async function DashboardPage() {
  const user = await requireUser();
  const projects = await listProjects(user.id);

  const summaries = projects.map((p) => {
    const { tasks, deps } = toEngine(p);
    return { project: p, tasks, deps, schedule: computeSchedule(tasks, deps) };
  });
  const focus = summaries.find((s) => s.tasks.length > 0) ?? null;

  return (
    <>
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-2">
          <span className="text-sm font-medium text-muted">{greeting()}, {user.name.split(" ")[0]}</span>
          <h1 className="m-0 font-display text-[40px] leading-[1] font-bold tracking-[-0.04em] md:text-[52px]">Your projects at a glance</h1>
        </div>
        <span className="rounded-full border border-line-2 bg-white px-3.5 py-1.5 text-[13px] font-semibold text-body">
          {projects.length} {projects.length === 1 ? "project" : "projects"} · {summaries.reduce((n, s) => n + s.tasks.length, 0)} tasks
        </span>
      </header>

      {focus ? <FocusHero {...focus} /> : <EmptyHero />}

      {focus && <FocusPanels {...focus} />}

      <section aria-labelledby="projects-title" className="flex flex-col gap-4">
        <h2 id="projects-title" className={h2}>All projects</h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 2xl:grid-cols-4">
          {summaries.map(({ project, tasks, schedule }) => {
            const crit = schedule.criticalPath.length;
            const pct = tasks.length ? (crit / tasks.length) * 100 : 0;
            return (
              <Link
                key={project.id}
                href={`/projects/${project.id}`}
                className="group flex items-center gap-5 rounded-[24px] border border-line bg-white p-6 text-ink no-underline transition duration-300 hover:-translate-y-0.5 hover:border-line-2 hover:shadow-[0_20px_40px_-16px_rgba(19,20,58,.18)]"
              >
                <ProgressRing percent={pct} label="critical" />
                <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                  <span className="truncate text-base font-bold">{project.name}</span>
                  <span className="text-[13px] text-muted">{tasks.length ? `${crit} of ${tasks.length} tasks on critical path` : "No tasks yet"}</span>
                  {tasks.length > 0 && (
                    <span className="text-[13px] font-semibold text-lime-ink">
                      Finish {formatLong(finishDate(project.startDate, schedule.totalDays))} · {schedule.totalDays} days
                    </span>
                  )}
                </div>
                <ArrowRightIcon className="shrink-0 text-subtle transition-transform group-hover:translate-x-0.5 group-hover:text-ink" />
              </Link>
            );
          })}
          <div className={cx(card, "flex flex-col gap-3")}>
            <span className="text-base font-bold">New project</span>
            <NewProjectForm />
          </div>
        </div>
      </section>
    </>
  );
}

function EmptyHero() {
  return (
    <section className="tp-dots flex flex-col items-start gap-4 rounded-[28px] bg-ink p-8 text-white md:p-10">
      <h2 className="m-0 font-display text-3xl font-bold tracking-[-0.03em]">Add tasks to see your critical path</h2>
      <p className="m-0 max-w-md text-[15px] leading-relaxed text-on-ink">
        Create a project below and add a few tasks, or load the demo project to explore the simulator.
      </p>
      <form action={createDemo}>
        <button type="submit" className={btn.primary}>Load demo project</button>
      </form>
    </section>
  );
}

function FocusHero({ project, tasks, schedule }: { project: Project; tasks: Engine["tasks"]; schedule: Sched }) {
  const withSlack = tasks.filter((t) => schedule.tasks[t.id].slack > 0).length;
  const finish = formatLong(finishDate(project.startDate, schedule.totalDays));
  const kpis = [
    { label: "Project duration", value: `${schedule.totalDays}`, unit: "working days" },
    { label: "On critical path", value: `${schedule.criticalPath.length}`, unit: `of ${tasks.length} tasks` },
    { label: "Tasks with slack", value: `${withSlack}`, unit: "can slip safely" },
    { label: "Saved scenarios", value: `${project.scenarios.length}`, unit: "what-ifs" },
  ];

  return (
    <section aria-label="Focus project" className="tp-dots flex flex-wrap gap-8 rounded-[28px] bg-ink p-7 text-white md:p-9">
      <div className="flex flex-[1_1_360px] flex-col gap-5">
        <span className="self-start rounded-full bg-white/10 px-3 py-[5px] text-[13px] font-bold text-lime">Focus project</span>
        <div className="flex flex-col gap-2">
          <h2 className="m-0 font-display text-[34px] leading-[1.05] font-bold tracking-[-0.035em] md:text-[44px]">{project.name}</h2>
          <p className="m-0 text-[15px] text-on-ink">
            Finishes <span className="inline-block -rotate-1 rounded-md bg-lime px-2 font-bold text-ink">{finish}</span> if nothing slips.
          </p>
        </div>
        <div className="mt-auto flex flex-wrap gap-3">
          <Link href={`/projects/${project.id}/simulator`} className="group flex h-12 items-center gap-2.5 rounded-[14px] bg-lime pr-2 pl-5 text-[15px] font-bold text-ink no-underline transition hover:-translate-y-0.5">
            Run what-if
            <span className="flex h-8 w-8 items-center justify-center rounded-[10px] bg-ink text-lime"><SimulatorIcon size={16} /></span>
          </Link>
          <Link href={`/projects/${project.id}`} className="flex h-12 items-center gap-2 rounded-[14px] border border-white/20 px-5 text-[15px] font-semibold text-white no-underline transition hover:bg-white/10">
            <PlanIcon size={16} /> Open plan
          </Link>
        </div>
      </div>
      <dl className="m-0 grid flex-[1_1_420px] grid-cols-2 gap-3">
        {kpis.map((k) => (
          <div key={k.label} className="flex flex-col gap-1 rounded-[18px] border border-white/10 bg-white/5 p-5">
            <dt className="text-[13px] text-on-ink">{k.label}</dt>
            <dd className="m-0 flex items-baseline gap-2">
              <span className="font-display text-[40px] leading-none font-bold tracking-[-0.03em] text-lime">{k.value}</span>
              <span className="text-[13px] text-on-ink">{k.unit}</span>
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

function FocusPanels({ project, tasks, deps, schedule }: { project: Project; tasks: Engine["tasks"]; deps: Engine["deps"]; schedule: Sched }) {
  const names = new Map(tasks.map((t) => [t.id, t.name]));
  const risks = scoreRisks(tasks, deps, schedule);
  const topRisks = Object.values(risks).sort((a, b) => b.score - a.score).slice(0, 5);
  const start = project.startDate;
  const total = Math.max(1, schedule.totalDays);
  const weeks = Math.ceil(total / 5);

  const keyDates = [
    { label: "Kickoff", date: formatLong(workingDayDate(start, 0)), dot: "bg-[#7BC21E]" },
    ...schedule.criticalPath
      .slice(1, -1)
      .filter((_, i, arr) => i === 0 || i === Math.floor(arr.length / 2) || i === arr.length - 1)
      .map((id) => ({ label: `${names.get(id)} starts`, date: formatLong(workingDayDate(start, schedule.tasks[id].es)), dot: "bg-violet" })),
    { label: "Finish", date: formatLong(finishDate(start, schedule.totalDays)), dot: "bg-ink" },
  ];

  const timeline = schedule.order.map((id) => ({ ...schedule.tasks[id], name: names.get(id) ?? id }));
  const scenarios = project.scenarios.slice(0, 3).map((sc) => {
    const r = simulate(tasks, deps, scenarioDelays(sc));
    return {
      id: sc.id,
      name: sc.name,
      date: formatLong(finishDate(start, r.simulated.totalDays)),
      tone: r.deltaDays === 0 ? "ok" : r.absorbedDays > 0 ? "warn" : "bad",
      note: r.deltaDays === 0 ? "Fully absorbed" : `+${r.deltaDays} days${r.absorbedDays ? ` · ${r.absorbedDays} absorbed` : ""}`,
    } as const;
  });

  return (
    <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
      {/* Timeline */}
      <section aria-labelledby="tl-title" className={cx(card, "flex min-w-0 flex-col gap-5 xl:col-span-2")}>
        <PanelHead id="tl-title" title="Timeline" sub={`${project.name} · ${tasks.length} tasks in working days`}>
          <Link href={`/projects/${project.id}/timeline`} className="text-sm font-semibold text-link no-underline hover:text-link-hover">Full timeline →</Link>
        </PanelHead>
        <div className="overflow-x-auto">
          <div className="grid min-w-[560px] grid-cols-[140px_minmax(0,1fr)] items-center gap-x-4 gap-y-2 text-[13px]">
            <span />
            <div className="grid text-[10px] font-bold tracking-[0.06em] text-subtle" style={{ gridTemplateColumns: `repeat(${weeks}, minmax(0, 1fr))` }}>
              {Array.from({ length: weeks }, (_, i) => <span key={i}>WK {i + 1}</span>)}
            </div>
            {timeline.map((t) => (
              <div key={t.id} className="contents">
                <span className={cx("truncate", t.critical ? "font-semibold text-ink" : "text-body")}>{t.name}</span>
                <div className="relative h-6 rounded-md" style={{ backgroundImage: `repeating-linear-gradient(90deg, transparent 0, transparent calc(${100 / weeks}% - 1px), var(--color-line) calc(${100 / weeks}% - 1px), var(--color-line) ${100 / weeks}%)` }}>
                  <span
                    title={`${t.name}: ${formatRange(start, t.es, t.ef)}`}
                    className={cx("absolute top-[3px] h-[18px] rounded-md", t.critical ? "bg-crit" : "bg-violet")}
                    style={{ left: `${(t.es / total) * 100}%`, width: `${(t.duration / total) * 100}%` }}
                  />
                  {t.slack > 0 && (
                    <span className="tp-slack absolute top-[3px] h-[18px] rounded-r-md" style={{ left: `${(t.ef / total) * 100}%`, width: `${(t.slack / total) * 100}%` }} />
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="flex flex-wrap gap-4 text-xs text-muted">
          <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-[3px] bg-crit" />Critical path</span>
          <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-[3px] bg-violet" />Has slack</span>
          <span className="flex items-center gap-1.5"><span className="tp-slack h-2.5 w-2.5 rounded-[3px]" />Slack left</span>
        </div>
      </section>

      {/* Risks */}
      <section aria-labelledby="risk-title" className={cx(card, "flex flex-col gap-4")}>
        <PanelHead id="risk-title" title="Top risks" sub="Score 0–100, highest first" />
        <ul className="m-0 flex list-none flex-col gap-2.5 p-0">
          {topRisks.map((r) => (
            <li key={r.id} className="flex flex-col gap-2 rounded-[16px] bg-panel-2 p-3.5">
              <div className="flex items-center justify-between gap-3">
                <span className="truncate text-sm font-semibold">{names.get(r.id)}</span>
                <RiskChip level={r.level} score={r.score} />
              </div>
              <span className="h-1.5 rounded-full bg-line"><span className={cx("block h-full rounded-full", RISK_BAR[r.level])} style={{ width: `${r.score}%` }} /></span>
              <span className="text-xs text-muted">{r.reason}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* Critical path */}
      <section aria-labelledby="cp-title" className={cx(card, "flex min-w-0 flex-col gap-5 xl:col-span-2")}>
        <PanelHead id="cp-title" title="Critical path" sub="Any delay on these tasks moves the deadline">
          <Link href={`/projects/${project.id}/simulator`} className={btn.dark}>Run what-if</Link>
        </PanelHead>
        <ol className="m-0 flex list-none flex-wrap items-center gap-2.5 p-0">
          {schedule.criticalPath.map((id, i) => {
            const s = schedule.tasks[id];
            const last = i === schedule.criticalPath.length - 1;
            return (
              <li key={id} className="flex items-center gap-2.5">
                <div className={cx("flex flex-col gap-0.5 rounded-[14px] px-3.5 py-2.5", last ? "bg-ink text-lime" : "bg-crit-soft text-crit-ink")}>
                  <span className="text-sm font-bold">{names.get(id)}</span>
                  <span className={cx("text-xs", last && "text-white")}>{s.duration}d · {formatRange(start, s.es, s.ef)}</span>
                </div>
                {!last && <ArrowRightIcon className="text-subtle" />}
              </li>
            );
          })}
        </ol>
      </section>

      {/* Key dates */}
      <section aria-labelledby="kd-title" className={cx(card, "flex flex-col gap-4")}>
        <PanelHead id="kd-title" title="Key dates" />
        <ol className="m-0 flex list-none flex-col p-0">
          {keyDates.map((k, i) => (
            <li key={k.label} className="relative flex gap-3 pb-4 last:pb-0">
              {i < keyDates.length - 1 && <span aria-hidden="true" className="absolute top-4 left-[4.5px] h-full w-px bg-line-2" />}
              <span className={cx("relative mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ring-4 ring-white", k.dot)} />
              <div className="flex flex-col gap-0.5">
                <span className="text-sm font-semibold">{k.label}</span>
                <span className="text-[13px] text-muted">{k.date}</span>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {/* Scenarios */}
      <section aria-labelledby="sc-title" className={cx(card, "flex min-w-0 flex-col gap-4 xl:col-span-3")}>
        <PanelHead id="sc-title" title="Saved scenarios" sub="Each what-if compared with the baseline finish date">
          <Link href={`/projects/${project.id}/scenarios`} className="text-sm font-semibold text-link no-underline hover:text-link-hover">Compare all →</Link>
        </PanelHead>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <ScenarioTile name="Baseline" date={formatLong(finishDate(start, schedule.totalDays))} tone="ok" note="On plan" />
          {scenarios.map((s) => <ScenarioTile key={s.id} {...s} />)}
          {scenarios.length === 0 && (
            <Link href={`/projects/${project.id}/simulator`} className="flex flex-col justify-center gap-1.5 rounded-[18px] border border-dashed border-line-3 p-4 text-ink no-underline hover:bg-panel-2">
              <span className="text-sm font-semibold">No scenarios yet</span>
              <span className="text-[13px] text-muted">Simulate a delay and save it to compare here.</span>
            </Link>
          )}
        </div>
      </section>
    </div>
  );
}

function PanelHead({ id, title, sub, children }: { id: string; title: string; sub?: string; children?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex flex-col gap-1">
        <h2 id={id} className={h2}>{title}</h2>
        {sub && <span className="text-[13px] text-muted">{sub}</span>}
      </div>
      {children}
    </div>
  );
}

function ScenarioTile({ name, date, note, tone }: { name: string; date: string; note: string; tone: "ok" | "warn" | "bad" }) {
  const chip = { ok: "bg-lime-soft text-lime-ink", warn: "bg-warn-soft text-warn-ink", bad: "bg-crit-soft text-crit-ink" }[tone];
  return (
    <div className="flex flex-col gap-1.5 rounded-[18px] border border-line bg-panel-2 p-4">
      <span className="text-sm font-semibold">{name}</span>
      <span className="font-display text-[22px] font-bold tracking-[-0.02em]">{date}</span>
      <span className={cx("self-start rounded-lg px-2 py-0.5 text-xs font-semibold", chip)}>{note}</span>
    </div>
  );
}
