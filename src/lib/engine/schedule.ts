import { adjacency, topologicalSort } from "./graph";
import type { Delays, EngineDependency, EngineTask, Schedule, TaskSchedule } from "./types";

/**
 * Critical Path Method: forward pass for earliest dates, backward pass for latest dates.
 * Day offsets are working days from the project start; ef/lf are exclusive.
 */
export function computeSchedule(
  tasks: EngineTask[],
  deps: EngineDependency[],
  delays: Delays = {},
): Schedule {
  const order = topologicalSort(tasks, deps);
  const { succ, pred } = adjacency(tasks, deps);
  const byId = new Map(tasks.map((t) => [t.id, t]));
  const out: Record<string, TaskSchedule> = {};

  for (const id of order) {
    const t = byId.get(id)!;
    const duration = t.duration + Math.max(0, delays[id] ?? 0);
    const preds = pred.get(id)!;
    const es = preds.reduce((m, p) => Math.max(m, out[p].ef), 0);
    const level = preds.reduce((m, p) => Math.max(m, out[p].level + 1), 0);
    out[id] = { id, duration, es, ef: es + duration, ls: 0, lf: 0, slack: 0, critical: false, level };
  }

  const totalDays = order.reduce((m, id) => Math.max(m, out[id].ef), 0);

  for (const id of [...order].reverse()) {
    const s = succ.get(id)!;
    const lf = s.length ? Math.min(...s.map((x) => out[x].ls)) : totalDays;
    const ls = lf - out[id].duration;
    out[id].lf = lf;
    out[id].ls = ls;
    out[id].slack = ls - out[id].es;
    out[id].critical = out[id].slack === 0;
  }

  return {
    order,
    tasks: out,
    totalDays,
    criticalPath: order.filter((id) => out[id].critical),
  };
}

export interface SimulationResult {
  baseline: Schedule;
  simulated: Schedule;
  deltaDays: number; // how much the finish moved
  totalDelay: number; // delay days added
  absorbedDays: number; // delay days soaked up by slack
  shifts: { id: string; startShift: number; finishShift: number }[];
  newlyCritical: string[];
}

export function simulate(tasks: EngineTask[], deps: EngineDependency[], delays: Delays): SimulationResult {
  const baseline = computeSchedule(tasks, deps);
  const simulated = computeSchedule(tasks, deps, delays);
  const deltaDays = simulated.totalDays - baseline.totalDays;
  const totalDelay = Object.entries(delays)
    .filter(([id]) => id in baseline.tasks)
    .reduce((s, [, d]) => s + Math.max(0, d), 0);

  return {
    baseline,
    simulated,
    deltaDays,
    totalDelay,
    absorbedDays: Math.max(0, totalDelay - deltaDays),
    shifts: baseline.order
      .map((id) => ({
        id,
        startShift: simulated.tasks[id].es - baseline.tasks[id].es,
        finishShift: simulated.tasks[id].ef - baseline.tasks[id].ef,
      }))
      .filter((s) => s.startShift > 0 || s.finishShift > 0),
    newlyCritical: baseline.order.filter((id) => simulated.tasks[id].critical && !baseline.tasks[id].critical),
  };
}
