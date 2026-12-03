"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { assertOwnsProject, requireUser } from "@/lib/dal";
import { db } from "@/lib/db";
import { findCyclePath, parseDateInput } from "@/lib/engine";
import { createDemoProject } from "@/lib/seed-demo";

export type FormState = { error?: string; ok?: boolean; message?: string } | undefined;

const UNCERTAINTY = z.enum(["LOW", "MEDIUM", "HIGH"]);

function refreshProject(projectId: string) {
  revalidatePath(`/projects/${projectId}`, "layout");
  revalidatePath("/dashboard");
}

// ── Projects ────────────────────────────────────────────────────────────────

const projectSchema = z.object({
  name: z.string().trim().min(1, "Name the project").max(100),
  startDate: z.string().refine((v) => parseDateInput(v) !== null, "Pick a start date"),
});

export async function createProject(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  const parsed = projectSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const project = await db.project.create({
    data: { ownerId: user.id, name: parsed.data.name, startDate: parseDateInput(parsed.data.startDate)! },
  });
  redirect(`/projects/${project.id}`);
}

export async function createDemo() {
  const user = await requireUser();
  const project = await createDemoProject(db, user.id);
  redirect(`/projects/${project.id}`);
}

export async function updateProject(projectId: string, _prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  await assertOwnsProject(user.id, projectId);
  const parsed = projectSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  await db.project.update({
    where: { id: projectId },
    data: { name: parsed.data.name, startDate: parseDateInput(parsed.data.startDate)! },
  });
  refreshProject(projectId);
  return { ok: true, message: "Project updated" };
}

export async function deleteProject(projectId: string) {
  const user = await requireUser();
  await assertOwnsProject(user.id, projectId);
  await db.project.delete({ where: { id: projectId } });
  revalidatePath("/dashboard");
  redirect("/dashboard");
}

// ── Tasks ───────────────────────────────────────────────────────────────────

const taskSchema = z.object({
  name: z.string().trim().min(1, "Name the task").max(120),
  team: z.string().trim().min(1).max(40).default("General"),
  duration: z.coerce.number().int("Use whole days").min(1, "Duration must be at least 1 day").max(1000),
  uncertainty: UNCERTAINTY,
});

export async function createTask(projectId: string, _prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  await assertOwnsProject(user.id, projectId);
  const parsed = taskSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const predecessorIds = formData.getAll("after").map(String);
  const valid = await db.task.findMany({
    where: { projectId, id: { in: predecessorIds } },
    select: { id: true },
  });
  if (valid.length !== predecessorIds.length) return { error: "One of the selected tasks no longer exists." };

  // A brand-new task has no successors, so linking it after existing tasks can't create a loop.
  await db.$transaction(async (tx) => {
    const task = await tx.task.create({ data: { projectId, ...parsed.data } });
    if (predecessorIds.length) {
      await tx.dependency.createMany({
        data: predecessorIds.map((p) => ({ projectId, predecessorId: p, successorId: task.id })),
      });
    }
  });
  refreshProject(projectId);
  return { ok: true, message: `Added “${parsed.data.name}”` };
}

export async function updateTask(projectId: string, taskId: string, _prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  await assertOwnsProject(user.id, projectId);
  const parsed = taskSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const res = await db.task.updateMany({ where: { id: taskId, projectId }, data: parsed.data });
  if (res.count === 0) return { error: "Task not found" };
  refreshProject(projectId);
  return { ok: true, message: "Saved" };
}

export async function deleteTask(projectId: string, taskId: string) {
  const user = await requireUser();
  await assertOwnsProject(user.id, projectId);
  await db.task.deleteMany({ where: { id: taskId, projectId } });
  refreshProject(projectId);
}

// ── Dependencies ────────────────────────────────────────────────────────────

export async function addDependency(projectId: string, _prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  await assertOwnsProject(user.id, projectId);
  const predecessorId = String(formData.get("predecessorId") ?? "");
  const successorId = String(formData.get("successorId") ?? "");
  if (!predecessorId || !successorId) return { error: "Pick both tasks." };

  return db.$transaction(async (tx) => {
    const tasks = await tx.task.findMany({ where: { projectId }, select: { id: true, name: true } });
    const names = new Map(tasks.map((t) => [t.id, t.name]));
    if (!names.has(predecessorId) || !names.has(successorId)) return { error: "Task not found." };

    const deps = await tx.dependency.findMany({
      where: { projectId },
      select: { predecessorId: true, successorId: true },
    });
    if (deps.some((d) => d.predecessorId === predecessorId && d.successorId === successorId)) {
      return { error: "That link already exists." };
    }
    const loop = findCyclePath(deps, predecessorId, successorId);
    if (loop) {
      if (loop.length === 1) return { error: "A task can't wait on itself." };
      const chain = loop.map((id) => names.get(id)).join(" → ");
      return {
        error: `That makes a loop. ${names.get(predecessorId)} already waits on ${names.get(successorId)} (${chain}). Remove one link to continue.`,
      };
    }
    await tx.dependency.create({ data: { projectId, predecessorId, successorId } });
    refreshProject(projectId);
    return { ok: true, message: `${names.get(successorId)} now starts after ${names.get(predecessorId)}` };
  });
}

export async function removeDependency(projectId: string, dependencyId: string) {
  const user = await requireUser();
  await assertOwnsProject(user.id, projectId);
  await db.dependency.deleteMany({ where: { id: dependencyId, projectId } });
  refreshProject(projectId);
}

// ── Scenarios ───────────────────────────────────────────────────────────────

const scenarioSchema = z.object({
  name: z.string().trim().min(1, "Name the scenario").max(80),
  delays: z.record(z.string(), z.number().int().min(1).max(365)),
});

export async function saveScenario(
  projectId: string,
  input: { name: string; delays: Record<string, number> },
): Promise<FormState> {
  const user = await requireUser();
  await assertOwnsProject(user.id, projectId);
  const parsed = scenarioSchema.safeParse(input);
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const taskIds = Object.keys(parsed.data.delays);
  const count = await db.task.count({ where: { projectId, id: { in: taskIds } } });
  if (count !== taskIds.length) return { error: "A delayed task no longer exists." };

  await db.scenario.create({
    data: {
      projectId,
      name: parsed.data.name,
      delays: { create: Object.entries(parsed.data.delays).map(([taskId, delayDays]) => ({ taskId, delayDays })) },
    },
  });
  refreshProject(projectId);
  return { ok: true, message: `Saved “${parsed.data.name}”` };
}

export async function deleteScenario(projectId: string, scenarioId: string) {
  const user = await requireUser();
  await assertOwnsProject(user.id, projectId);
  await db.scenario.deleteMany({ where: { id: scenarioId, projectId } });
  refreshProject(projectId);
}
