import { randomUUID } from "node:crypto";
import type { PrismaClient } from "@prisma/client";
import { DEMO_PROJECT } from "./demo";
import { parseDateInput } from "./engine/calendar";

/**
 * Create the demo project (tasks, dependencies, scenarios) for a user.
 *
 * IDs are generated here so every insert can go in one batched transaction.
 * An interactive transaction would make ~25 sequential round trips, which
 * overruns Prisma's 5 s transaction timeout on a remote database like Neon.
 */
export async function createDemoProject(db: PrismaClient, ownerId: string) {
  const projectId = randomUUID();
  const base = Date.now();
  // Pages order tasks and scenarios by createdAt, so space them 1 ms apart.
  const at = (i: number) => new Date(base + i);

  const ids: Record<string, string> = {};
  const tasks = DEMO_PROJECT.tasks.map((t, i) => {
    ids[t.key] = randomUUID();
    return {
      id: ids[t.key],
      projectId,
      name: t.name,
      team: t.team,
      duration: t.duration,
      uncertainty: t.uncertainty,
      createdAt: at(i),
    };
  });
  const scenarios = DEMO_PROJECT.scenarios.map((s, i) => ({ id: randomUUID(), projectId, name: s.name, createdAt: at(i), delays: s.delays }));

  const [project] = await db.$transaction([
    db.project.create({
      data: { id: projectId, ownerId, name: DEMO_PROJECT.name, startDate: parseDateInput(DEMO_PROJECT.startDate)! },
    }),
    db.task.createMany({ data: tasks }),
    db.dependency.createMany({
      data: DEMO_PROJECT.dependencies.map(([p, s]) => ({ projectId, predecessorId: ids[p], successorId: ids[s] })),
    }),
    db.scenario.createMany({ data: scenarios.map((s) => ({ id: s.id, projectId, name: s.name, createdAt: s.createdAt })) }),
    db.scenarioDelay.createMany({
      data: scenarios.flatMap((s) =>
        Object.entries(s.delays).map(([k, d]) => ({ scenarioId: s.id, taskId: ids[k], delayDays: d })),
      ),
    }),
  ]);
  return project;
}
