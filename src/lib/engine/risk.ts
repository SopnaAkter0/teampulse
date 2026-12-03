import { downstreamCounts } from "./graph";
import type { EngineDependency, EngineTask, RiskLevel, Schedule, TaskRisk } from "./types";

const UNCERTAINTY_WEIGHT = { LOW: 0.2, MEDIUM: 0.5, HIGH: 1 } as const;

/**
 * Rule-based, explainable risk score:
 *   40% slack (0 slack = 1, decays as slack grows)
 * + 30% share of the project that depends on this task
 * + 30% estimate uncertainty
 */
export function scoreRisks(tasks: EngineTask[], deps: EngineDependency[], schedule: Schedule): Record<string, TaskRisk> {
  const downstream = downstreamCounts(tasks, deps);
  const others = Math.max(1, tasks.length - 1);
  const result: Record<string, TaskRisk> = {};

  for (const t of tasks) {
    const s = schedule.tasks[t.id];
    const slackFactor = 1 / (1 + s.slack);
    const down = downstream.get(t.id) ?? 0;
    const downFactor = down / others;
    const uncFactor = UNCERTAINTY_WEIGHT[t.uncertainty];
    const parts = { slack: 0.4 * slackFactor, downstream: 0.3 * downFactor, uncertainty: 0.3 * uncFactor };
    const score = Math.round((parts.slack + parts.downstream + parts.uncertainty) * 100);
    const level: RiskLevel = score >= 65 ? "HIGH" : score >= 40 ? "MEDIUM" : "LOW";

    const reasons: string[] = [];
    reasons.push(s.slack === 0 ? "0 slack" : `${s.slack}d slack`);
    if (down > 0) reasons.push(down === others ? `blocks all ${down} tasks` : `${down} downstream`);
    if (t.uncertainty !== "LOW") reasons.push(`${t.uncertainty.toLowerCase()} uncertainty`);

    result[t.id] = { id: t.id, score, level, reason: reasons.join(" · "), downstream: down };
  }
  return result;
}
