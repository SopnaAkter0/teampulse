import { notFound, redirect } from "next/navigation";
import { cache } from "react";
import { db } from "./db";
import type { EngineDependency, EngineTask } from "./engine";
import { readSession } from "./session";

/** The signed-in user, or null. */
export const getCurrentUser = cache(async () => {
  const session = await readSession();
  if (!session) return null;
  return db.user.findUnique({
    where: { id: session.userId },
    select: { id: true, name: true, email: true, workspace: true },
  });
});

/** The signed-in user, or a redirect to /signin. */
export const requireUser = cache(async () => {
  const user = await getCurrentUser();
  if (!user) redirect("/signin");
  return user;
});

export const listProjects = cache(async (userId: string) =>
  db.project.findMany({
    where: { ownerId: userId },
    orderBy: { createdAt: "asc" },
    include: {
      tasks: { orderBy: { createdAt: "asc" } },
      dependencies: true,
      scenarios: { include: { delays: true }, orderBy: { createdAt: "asc" } },
    },
  }),
);

export type FullProject = Awaited<ReturnType<typeof listProjects>>[number];

/** A project the user owns, with everything the engine needs, or 404. */
export const getProject = cache(async (userId: string, projectId: string) => {
  const project = await db.project.findFirst({
    where: { id: projectId, ownerId: userId },
    include: {
      tasks: { orderBy: { createdAt: "asc" } },
      dependencies: true,
      scenarios: { include: { delays: true }, orderBy: { createdAt: "asc" } },
    },
  });
  if (!project) notFound();
  return project;
});

export function toEngine(project: FullProject): { tasks: EngineTask[]; deps: EngineDependency[] } {
  return {
    tasks: project.tasks.map((t) => ({
      id: t.id,
      name: t.name,
      duration: t.duration,
      uncertainty: t.uncertainty,
      team: t.team,
    })),
    deps: project.dependencies.map((d) => ({ predecessorId: d.predecessorId, successorId: d.successorId })),
  };
}

export function scenarioDelays(scenario: FullProject["scenarios"][number]) {
  return Object.fromEntries(scenario.delays.map((d) => [d.taskId, d.delayDays]));
}

/** Throws unless the user owns the project. For use in server actions. */
export async function assertOwnsProject(userId: string, projectId: string) {
  const found = await db.project.findFirst({ where: { id: projectId, ownerId: userId }, select: { id: true } });
  if (!found) throw new Error("Project not found");
}
