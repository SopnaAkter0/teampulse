import type { EngineDependency, EngineTask } from "./types";

export class CycleError extends Error {
  constructor(public readonly taskIds: string[]) {
    super(`Dependency cycle between tasks: ${taskIds.join(", ")}`);
    this.name = "CycleError";
  }
}

export function adjacency(tasks: EngineTask[], deps: EngineDependency[]) {
  const succ = new Map<string, string[]>();
  const pred = new Map<string, string[]>();
  for (const t of tasks) {
    succ.set(t.id, []);
    pred.set(t.id, []);
  }
  for (const d of deps) {
    if (!succ.has(d.predecessorId) || !succ.has(d.successorId)) continue;
    succ.get(d.predecessorId)!.push(d.successorId);
    pred.get(d.successorId)!.push(d.predecessorId);
  }
  return { succ, pred };
}

/** Kahn's algorithm. Keeps the input order among ready tasks so output is stable. Throws CycleError. */
export function topologicalSort(tasks: EngineTask[], deps: EngineDependency[]): string[] {
  const { succ, pred } = adjacency(tasks, deps);
  const indegree = new Map<string, number>();
  for (const t of tasks) indegree.set(t.id, pred.get(t.id)!.length);

  const position = new Map(tasks.map((t, i) => [t.id, i]));
  const ready = tasks.filter((t) => indegree.get(t.id) === 0).map((t) => t.id);
  const order: string[] = [];

  while (ready.length) {
    ready.sort((a, b) => position.get(a)! - position.get(b)!);
    const id = ready.shift()!;
    order.push(id);
    for (const s of succ.get(id)!) {
      const n = indegree.get(s)! - 1;
      indegree.set(s, n);
      if (n === 0) ready.push(s);
    }
  }

  if (order.length !== tasks.length) {
    throw new CycleError(tasks.filter((t) => indegree.get(t.id)! > 0).map((t) => t.id));
  }
  return order;
}

/**
 * Would adding predecessor → successor create a loop?
 * Returns the existing path successor → … → predecessor that would close the loop, or null.
 */
export function findCyclePath(
  deps: EngineDependency[],
  predecessorId: string,
  successorId: string,
): string[] | null {
  if (predecessorId === successorId) return [predecessorId];
  const succ = new Map<string, string[]>();
  for (const d of deps) {
    if (!succ.has(d.predecessorId)) succ.set(d.predecessorId, []);
    succ.get(d.predecessorId)!.push(d.successorId);
  }
  const parent = new Map<string, string | null>([[successorId, null]]);
  const stack = [successorId];
  while (stack.length) {
    const node = stack.pop()!;
    if (node === predecessorId) {
      const path: string[] = [];
      for (let n: string | null = node; n !== null; n = parent.get(n) ?? null) path.unshift(n);
      return path;
    }
    for (const next of succ.get(node) ?? []) {
      if (!parent.has(next)) {
        parent.set(next, node);
        stack.push(next);
      }
    }
  }
  return null;
}

/** Number of tasks reachable downstream from each task. */
export function downstreamCounts(tasks: EngineTask[], deps: EngineDependency[]): Map<string, number> {
  const { succ } = adjacency(tasks, deps);
  const result = new Map<string, number>();
  for (const t of tasks) {
    const seen = new Set<string>();
    const stack = [...succ.get(t.id)!];
    while (stack.length) {
      const n = stack.pop()!;
      if (seen.has(n)) continue;
      seen.add(n);
      stack.push(...succ.get(n)!);
    }
    result.set(t.id, seen.size);
  }
  return result;
}
