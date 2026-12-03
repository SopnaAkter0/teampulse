export type Uncertainty = "LOW" | "MEDIUM" | "HIGH";

export interface EngineTask {
  id: string;
  name: string;
  duration: number; // working days, >= 1
  uncertainty: Uncertainty;
  team?: string;
}

/** Finish-to-start: successor may start once predecessor finishes. */
export interface EngineDependency {
  predecessorId: string;
  successorId: string;
}

/** Extra working days per task id. */
export type Delays = Record<string, number>;

export interface TaskSchedule {
  id: string;
  duration: number; // effective duration (base + delay)
  es: number; // early start (day offset, inclusive)
  ef: number; // early finish (day offset, exclusive)
  ls: number;
  lf: number;
  slack: number;
  critical: boolean;
  level: number; // 0-based dependency depth
}

export interface Schedule {
  order: string[]; // topological order
  tasks: Record<string, TaskSchedule>;
  totalDays: number;
  criticalPath: string[]; // critical task ids in topological order
}

export type RiskLevel = "LOW" | "MEDIUM" | "HIGH";

export interface TaskRisk {
  id: string;
  score: number; // 0–100
  level: RiskLevel;
  reason: string;
  downstream: number;
}
