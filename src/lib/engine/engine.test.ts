import { describe, expect, it } from "vitest";
import { DEMO_PROJECT } from "../demo";
import {
  computeSchedule,
  CycleError,
  findCyclePath,
  finishDate,
  formatLong,
  formatRange,
  parseDateInput,
  scoreRisks,
  simulate,
  topologicalSort,
  workingDayDate,
  type EngineDependency,
  type EngineTask,
} from "./index";

const tasks: EngineTask[] = DEMO_PROJECT.tasks.map((t) => ({ id: t.key, ...t }));
const deps: EngineDependency[] = DEMO_PROJECT.dependencies.map(([p, s]) => ({ predecessorId: p, successorId: s }));
const start = parseDateInput(DEMO_PROJECT.startDate)!;

describe("topologicalSort", () => {
  it("orders every predecessor before its successor", () => {
    const order = topologicalSort(tasks, deps);
    for (const d of deps) expect(order.indexOf(d.predecessorId)).toBeLessThan(order.indexOf(d.successorId));
  });

  it("throws CycleError on a loop", () => {
    expect(() => topologicalSort(tasks, [...deps, { predecessorId: "I", successorId: "A" }])).toThrow(CycleError);
  });
});

describe("findCyclePath", () => {
  it("returns the path that would close the loop", () => {
    const path = findCyclePath(deps, "I", "A")!;
    expect(path[0]).toBe("A");
    expect(path.at(-1)).toBe("I");
    for (let i = 1; i < path.length; i++) {
      expect(deps).toContainEqual({ predecessorId: path[i - 1], successorId: path[i] });
    }
  });
  it("returns null for a safe edge", () => {
    expect(findCyclePath(deps, "C", "E")).toBeNull();
  });
  it("rejects self dependencies", () => {
    expect(findCyclePath(deps, "A", "A")).toEqual(["A"]);
  });
});

describe("computeSchedule (CPM)", () => {
  const s = computeSchedule(tasks, deps);

  it("finds the project duration", () => {
    expect(s.totalDays).toBe(36);
  });

  it("computes early and late dates", () => {
    expect(s.tasks.F).toMatchObject({ es: 23, ef: 29, ls: 23, lf: 29 });
    expect(s.tasks.D).toMatchObject({ es: 9, ef: 21, ls: 11, lf: 23 });
  });

  it("computes slack", () => {
    expect(Object.fromEntries(s.order.map((id) => [id, s.tasks[id].slack]))).toEqual({
      A: 0, B: 0, C: 2, D: 2, E: 0, F: 0, G: 0, H: 10, I: 0,
    });
  });

  it("marks the critical path", () => {
    expect(s.criticalPath).toEqual(["A", "B", "E", "F", "G", "I"]);
  });

  it("assigns dependency levels", () => {
    expect(s.tasks.A.level).toBe(0);
    expect(s.tasks.F.level).toBe(3);
    expect(s.tasks.I.level).toBe(5);
  });

  it("handles an empty project", () => {
    expect(computeSchedule([], []).totalDays).toBe(0);
  });

  it("handles independent tasks", () => {
    const r = computeSchedule(
      [
        { id: "x", name: "x", duration: 3, uncertainty: "LOW" },
        { id: "y", name: "y", duration: 5, uncertainty: "LOW" },
      ],
      [],
    );
    expect(r.totalDays).toBe(5);
    expect(r.tasks.x.slack).toBe(2);
    expect(r.criticalPath).toEqual(["y"]);
  });
});

describe("simulate", () => {
  it("absorbs a delay that fits in slack", () => {
    const r = simulate(tasks, deps, { H: 8 });
    expect(r.deltaDays).toBe(0);
    expect(r.absorbedDays).toBe(8);
  });

  it("partly absorbs a delay larger than slack and changes the critical path", () => {
    const r = simulate(tasks, deps, { D: 4 });
    expect(r.deltaDays).toBe(2);
    expect(r.absorbedDays).toBe(2);
    expect(r.newlyCritical).toEqual(["C", "D"]);
    expect(r.simulated.criticalPath).toEqual(["A", "C", "D", "F", "G", "I"]);
  });

  it("passes critical delays straight through", () => {
    const r = simulate(tasks, deps, { B: 3, G: 2 });
    expect(r.deltaDays).toBe(5);
    expect(r.absorbedDays).toBe(0);
    expect(r.shifts.map((x) => x.id)).toEqual(["B", "E", "F", "G", "I"]);
  });

  it("ignores negative and unknown delays", () => {
    const r = simulate(tasks, deps, { A: -3, ZZ: 5 });
    expect(r.deltaDays).toBe(0);
    expect(r.totalDelay).toBe(0);
  });
});

describe("scoreRisks", () => {
  const risks = scoreRisks(tasks, deps, computeSchedule(tasks, deps));
  it("scores tasks 0–100 with explainable levels", () => {
    expect(risks.F).toMatchObject({ score: 78, level: "HIGH" });
    expect(risks.A).toMatchObject({ score: 76, level: "HIGH", downstream: 8 });
    expect(risks.H.level).toBe("LOW");
    expect(risks.A.reason).toContain("blocks all 8 tasks");
  });
});

describe("calendar", () => {
  it("skips weekends", () => {
    expect(formatLong(workingDayDate(start, 5))).toBe("Mon, Jan 18");
    expect(formatLong(finishDate(start, 36))).toBe("Mon, Mar 1");
    expect(formatLong(finishDate(start, 38))).toBe("Wed, Mar 3");
  });
  it("rolls a weekend start to Monday", () => {
    expect(formatLong(workingDayDate(parseDateInput("2027-01-09")!, 0))).toBe("Mon, Jan 11");
  });
  it("formats ranges", () => {
    expect(formatRange(start, 5, 13)).toBe("Jan 18–27");
    expect(formatRange(start, 13, 23)).toBe("Jan 28–Feb 10");
  });
});
