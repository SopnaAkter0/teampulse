"use client";

import Link from "next/link";
import { useMemo, useState, useTransition } from "react";
import { saveScenario } from "@/app/actions/projects";
import { Gantt, GanttLegend } from "@/components/gantt";
import { btn, Card, CardHead, cx, DelayChip, field, FormError, ProjectHero, SlackChip, StepLabel } from "@/components/ui";
import {
  finishDate,
  formatLong,
  formatRange,
  parseDateInput,
  simulate,
  type Delays,
  type EngineDependency,
  type EngineTask,
} from "@/lib/engine";

const MAX_DELAY = 30;

export function Simulator({
  projectId,
  projectName,
  startDate,
  tasks,
  deps,
  initialDelays,
  initialName,
}: {
  projectId: string;
  projectName: string;
  startDate: string;
  tasks: EngineTask[];
  deps: EngineDependency[];
  initialDelays: Delays;
  initialName: string;
}) {
  const start = useMemo(() => parseDateInput(startDate)!, [startDate]);
  const [delays, setDelays] = useState<Delays>(initialDelays);
  const [selected, setSelected] = useState<string>(Object.keys(initialDelays)[0] ?? tasks[0].id);
  const [name, setName] = useState(initialName);
  const [result, setResult] = useState<{ error?: string; message?: string } | null>(null);
  const [saving, startSaving] = useTransition();

  const sim = useMemo(() => simulate(tasks, deps, delays), [tasks, deps, delays]);
  const names = useMemo(() => new Map(tasks.map((t) => [t.id, t.name])), [tasks]);
  const { baseline, simulated } = sim;

  const sel = tasks.find((t) => t.id === selected) ?? tasks[0];
  const selDelay = delays[sel.id] ?? 0;
  const selSlack = baseline.tasks[sel.id].slack;
  const finish = finishDate(start, simulated.totalDays);
  const critCount = simulated.criticalPath.length;
  const activeDelays = Object.entries(delays).filter(([, d]) => d > 0);

  function setDelay(id: string, value: number) {
    setResult(null);
    setDelays((prev) => {
      const next = { ...prev };
      if (value > 0) next[id] = value;
      else delete next[id];
      return next;
    });
  }

  function save() {
    const fallback = activeDelays.map(([id, d]) => `${names.get(id)} +${d}d`).join(", ");
    const scenarioName = name.trim() || fallback;
    startSaving(async () => {
      const r = await saveScenario(projectId, { name: scenarioName, delays: Object.fromEntries(activeDelays) });
      setResult(r ?? null);
    });
  }

  let explain: { text: string; tone: "neutral" | "ok" | "bad" };
  if (selDelay === 0) {
    explain = {
      tone: "neutral",
      text:
        selSlack === 0
          ? `${sel.name} is on the critical path: every day of delay moves the finish.`
          : `${sel.name} has ${selSlack} days of slack: it can slip that much without moving the finish.`,
    };
  } else if (selDelay <= selSlack) {
    explain = {
      tone: "ok",
      text: `Fully absorbed. ${sel.name} has ${selSlack} days of slack, so a ${selDelay}-day delay leaves the finish date unchanged.`,
    };
  } else {
    const hit = selDelay - selSlack;
    explain = {
      tone: "bad",
      text: `${selSlack > 0 ? `${selSlack} of ${selDelay} days absorbed by slack. The remaining ${hit}` : `No slack to absorb it. All ${hit}`} push the finish to ${formatLong(finish)}.`,
    };
  }
  const explainClass = {
    neutral: "bg-[#F1F1FA] text-body",
    ok: "bg-lime-soft text-lime-deep",
    bad: "bg-crit-soft text-crit-deep",
  }[explain.tone];

  const rows = baseline.order.map((id) => ({ id, name: names.get(id)!, highlight: id === sel.id }));

  return (
    <>
      <div aria-live="polite">
        <ProjectHero
          crumb={<>Projects / {projectName}</>}
          title="What if it slips?"
          subtitle="Delay any task and watch the ripple. Nothing is saved until you save a scenario."
          actions={
            <button
              type="button"
              onClick={() => { setDelays({}); setResult(null); }}
              disabled={activeDelays.length === 0}
              className="inline-flex h-11 cursor-pointer items-center rounded-xl border border-white/20 bg-transparent px-5 text-sm font-semibold text-white transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Reset all delays
            </button>
          }
          stats={[
            { label: "Projected finish", value: formatLong(finish).split(", ")[1], unit: `baseline ${formatLong(finishDate(start, baseline.totalDays)).split(", ")[1]}`, tone: sim.deltaDays === 0 ? "white" : "crit" },
            { label: "Deadline impact", value: sim.deltaDays === 0 ? "On time" : `+${sim.deltaDays}d`, unit: `${simulated.totalDays} working days`, tone: sim.deltaDays === 0 ? "lime" : "crit" },
            { label: "Absorbed by slack", value: `${sim.absorbedDays}d`, unit: `of ${sim.totalDelay} delay days` },
            { label: "Critical tasks", value: `${critCount}/${tasks.length}`, unit: sim.newlyCritical.length ? `${sim.newlyCritical.length} newly critical` : "same as baseline", tone: "white" },
          ]}
        />
      </div>

      <div className="flex flex-wrap items-start gap-5">
        <Card className="flex flex-[1_1_320px] flex-col gap-4 lg:sticky lg:top-3.5">
          <StepLabel n={1}>Pick a task</StepLabel>
          <div className="flex max-h-[420px] flex-col gap-1.5 overflow-y-auto">
            {baseline.order.map((id) => {
              const on = id === sel.id;
              const d = delays[id] ?? 0;
              return (
                <button
                  key={id}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setSelected(id)}
                  className={cx(
                    "flex min-h-11 cursor-pointer items-center justify-between gap-2.5 rounded-[14px] bg-white px-3 py-2 text-left text-sm text-ink transition-colors",
                    on ? "border-2 border-ink bg-[#F3FBDD]" : "border border-line hover:border-line-2 hover:bg-panel-2",
                  )}
                >
                  <span className="font-semibold">{names.get(id)}</span>
                  <span className="flex items-center gap-1.5">
                    {d > 0 && <DelayChip days={d} />}
                    <SlackChip slack={simulated.tasks[id].slack} />
                  </span>
                </button>
              );
            })}
          </div>

          <div className="mt-1.5"><StepLabel n={2}>Add a delay</StepLabel></div>
          <label className="flex flex-col gap-3 rounded-[18px] bg-panel-2 p-4 text-sm">
            <span className="flex items-center justify-between gap-3">
              <span>Delay <b>{sel.name}</b> by</span>
              <b className="rounded-lg bg-ink px-2.5 py-1 font-display text-base text-lime">+{selDelay}d</b>
            </span>
            <input
              type="range"
              min={0}
              max={MAX_DELAY}
              step={1}
              value={selDelay}
              onChange={(e) => setDelay(sel.id, Number(e.target.value))}
              className="h-7 w-full"
            />
          </label>
          <p className={cx("m-0 rounded-[14px] px-3.5 py-3 text-[13px] leading-relaxed", explainClass)}>{explain.text}</p>

          <div className="mt-1.5"><StepLabel n={3}>Save it</StepLabel></div>
          <label className={field.label}>
            Scenario name
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={activeDelays.length ? activeDelays.map(([id, d]) => `${names.get(id)} +${d}d`).join(", ") : "Add a delay first"}
              maxLength={80}
              className={cx(field.input, "h-11 text-sm")}
            />
          </label>
          <button type="button" onClick={save} disabled={saving || activeDelays.length === 0} className={btn.primary}>
            {saving ? "Saving…" : "Save as scenario"}
          </button>
          <FormError message={result?.error} />
          {result?.message && (
            <p role="status" className="m-0 flex flex-wrap items-center justify-between gap-2 rounded-[14px] bg-ink px-4 py-3 text-sm text-white">
              {result.message}
              <Link href={`/projects/${projectId}/scenarios`} className="font-semibold text-lime">
                Compare scenarios
              </Link>
            </p>
          )}
        </Card>

        <div className="flex min-w-0 flex-[999_1_560px] flex-col gap-5">
          <Card className="flex flex-col gap-5">
            <CardHead title="Simulated timeline" sub="Dashed outlines show the baseline; the selected task is highlighted">
              <GanttLegend baseline />
            </CardHead>
            <div className="overflow-x-auto">
            <Gantt rows={rows} schedule={simulated} baseline={baseline} start={start} showSlack={false} labelWidth={150} rowHeight={46} />
            </div>
          </Card>

          <Card className="flex flex-col gap-4">
            <CardHead title="Ripple effect" sub="Downstream tasks that move because of your delays" />
            {sim.shifts.length === 0 ? (
              <p className="m-0 rounded-[16px] border border-dashed border-line-3 px-4 py-6 text-center text-sm text-muted">No task has moved yet. Add a delay to see which downstream tasks shift.</p>
            ) : (
              <div className="grid grid-cols-[repeat(auto-fill,minmax(210px,1fr))] gap-2.5">
                {sim.shifts.map((s) => {
                  const t = simulated.tasks[s.id];
                  return (
                    <div key={s.id} className="flex items-center justify-between gap-2 rounded-[16px] border border-line bg-panel-2 px-4 py-3">
                      <div className="flex min-w-0 flex-col gap-0.5">
                        <span className="truncate text-sm font-semibold">{names.get(s.id)}</span>
                        <span className="text-xs text-muted">now {formatRange(start, t.es, t.ef)}</span>
                      </div>
                      <span className="rounded-lg bg-crit-soft px-2 py-0.5 text-xs font-bold text-crit-ink">+{s.finishShift}d</span>
                    </div>
                  );
                })}
              </div>
            )}
          </Card>
        </div>
      </div>
    </>
  );
}
