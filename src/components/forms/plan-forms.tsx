"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { addDependency, createTask, deleteProject, updateProject, updateTask } from "@/app/actions/projects";
import { btn, cx, field, FormError } from "@/components/ui";

type Option = { id: string; name: string };
type Uncertainty = "LOW" | "MEDIUM" | "HIGH";

const TEAMS = ["Product", "Design", "Engineering", "QA", "Support", "Marketing"];

function Success({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p role="status" className="m-0 rounded-[14px] bg-lime-soft px-3.5 py-2.5 text-[13px] font-medium text-lime-deep">
      {message}
    </p>
  );
}

function UncertaintyPicker({ defaultValue = "MEDIUM" }: { defaultValue?: Uncertainty }) {
  const [value, setValue] = useState<Uncertainty>(defaultValue);
  return (
    <fieldset className="m-0 flex flex-col gap-2 border-0 p-0">
      <legend className="mb-2 text-[13px] font-semibold">Uncertainty</legend>
      <div className="grid grid-cols-3 gap-1.5 rounded-xl bg-[#F1F1FA] p-1">
        {(["LOW", "MEDIUM", "HIGH"] as const).map((u) => (
          <label
            key={u}
            className={cx(
              "flex h-9 cursor-pointer items-center justify-center rounded-[9px] text-[13px] has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-link",
              value === u ? "bg-white font-semibold text-ink shadow-[0_1px_3px_rgba(19,20,58,.12)]" : "text-body",
            )}
          >
            <input type="radio" name="uncertainty" value={u} checked={value === u} onChange={() => setValue(u)} className="sr-only" />
            {u[0] + u.slice(1).toLowerCase()}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function TaskFields({
  idPrefix,
  defaults,
}: {
  idPrefix: string;
  defaults?: { name: string; team: string; duration: number; uncertainty: Uncertainty };
}) {
  return (
    <>
      <label className={field.label}>
        Task name
        <input name="name" required maxLength={120} defaultValue={defaults?.name} placeholder="e.g. Beta feedback round" className={field.input} />
      </label>
      <div className="grid grid-cols-2 gap-3">
        <label className={field.label}>
          Duration (days)
          <input name="duration" type="number" min={1} max={1000} required defaultValue={defaults?.duration ?? 3} className={field.input} />
        </label>
        <label className={field.label}>
          Team
          <input name="team" list={`${idPrefix}-teams`} required defaultValue={defaults?.team ?? "Engineering"} className={field.input} />
          <datalist id={`${idPrefix}-teams`}>
            {TEAMS.map((t) => (
              <option key={t} value={t} />
            ))}
          </datalist>
        </label>
      </div>
      <UncertaintyPicker defaultValue={defaults?.uncertainty} />
    </>
  );
}

export function AddTaskForm({ projectId, tasks }: { projectId: string; tasks: Option[] }) {
  const [state, action, pending] = useActionState(createTask.bind(null, projectId), undefined);
  const formRef = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state?.ok) formRef.current?.reset();
  }, [state]);

  return (
    <form ref={formRef} action={action} className="flex flex-col gap-4">
      <TaskFields idPrefix="add" />
      {tasks.length > 0 && (
        <fieldset className="m-0 flex max-h-56 flex-col gap-1 overflow-y-auto border-0 p-0">
          <legend className="mb-2 text-[13px] font-semibold">Starts after</legend>
          {tasks.map((t) => (
            <label key={t.id} className="flex items-center gap-2.5 rounded-[10px] px-2.5 py-2 text-sm hover:bg-panel has-[:checked]:bg-panel">
              <input type="checkbox" name="after" value={t.id} className="h-[18px] w-[18px]" />
              {t.name}
            </label>
          ))}
        </fieldset>
      )}
      <FormError message={state?.error} />
      <Success message={state?.ok ? state.message : undefined} />
      <button type="submit" disabled={pending} className={cx(btn.dark, "h-12 text-[15px]")}>
        {pending ? "Adding…" : "Add to plan"}
      </button>
    </form>
  );
}

export function EditTaskForm({
  projectId,
  task,
}: {
  projectId: string;
  task: { id: string; name: string; team: string; duration: number; uncertainty: Uncertainty };
}) {
  const [state, action, pending] = useActionState(updateTask.bind(null, projectId, task.id), undefined);
  return (
    <form action={action} className="flex flex-col gap-3">
      <TaskFields idPrefix={`edit-${task.id}`} defaults={task} />
      <FormError message={state?.error} />
      <Success message={state?.ok ? state.message : undefined} />
      <button type="submit" disabled={pending} className={btn.primary}>
        {pending ? "Saving…" : "Save changes"}
      </button>
    </form>
  );
}

export function AddDependencyForm({ projectId, tasks }: { projectId: string; tasks: Option[] }) {
  const [state, action, pending] = useActionState(addDependency.bind(null, projectId), undefined);
  return (
    <form action={action} className="flex flex-col gap-3">
      <label className={field.label}>
        This task
        <select name="successorId" required className={field.select} defaultValue="">
          <option value="" disabled>Choose a task</option>
          {tasks.map((t) => (
            <option key={t.id} value={t.id}>{t.name}</option>
          ))}
        </select>
      </label>
      <label className={field.label}>
        starts after
        <select name="predecessorId" required className={field.select} defaultValue="">
          <option value="" disabled>Choose a task</option>
          {tasks.map((t) => (
            <option key={t.id} value={t.id}>{t.name}</option>
          ))}
        </select>
      </label>
      <FormError message={state?.error} />
      <Success message={state?.ok ? state.message : undefined} />
      <button type="submit" disabled={pending} className={btn.outline}>
        {pending ? "Linking…" : "Add link"}
      </button>
    </form>
  );
}

export function ProjectSettings({ projectId, name, startDate }: { projectId: string; name: string; startDate: string }) {
  const [state, action, pending] = useActionState(updateProject.bind(null, projectId), undefined);
  return (
    <details className="relative">
      <summary className={cx(btn.outline, "list-none [&::-webkit-details-marker]:hidden")}>Project settings</summary>
      <div className="absolute left-0 z-20 mt-2 flex w-80 flex-col gap-4 rounded-2xl border border-line bg-white p-5 text-ink shadow-[0_12px_30px_rgba(19,20,58,.14)]">
        <form action={action} className="flex flex-col gap-3">
          <label className={field.label}>
            Project name
            <input name="name" required defaultValue={name} className={field.input} />
          </label>
          <label className={field.label}>
            Start date
            <input name="startDate" type="date" required defaultValue={startDate} className={field.input} />
          </label>
          <FormError message={state?.error} />
          <Success message={state?.ok ? state.message : undefined} />
          <button type="submit" disabled={pending} className={btn.primary}>
            {pending ? "Saving…" : "Save"}
          </button>
        </form>
        <form
          action={deleteProject.bind(null, projectId)}
          onSubmit={(e) => {
            if (!confirm(`Delete “${name}” and all its tasks and scenarios? This can't be undone.`)) e.preventDefault();
          }}
        >
          <button type="submit" className="h-10 w-full cursor-pointer rounded-xl border border-crit-soft bg-white text-sm font-semibold text-crit-ink hover:bg-crit-soft">
            Delete project
          </button>
        </form>
      </div>
    </details>
  );
}
