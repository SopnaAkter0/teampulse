"use client";

import { useActionState } from "react";
import { createProject } from "@/app/actions/projects";
import { btn, field, FormError } from "@/components/ui";

export function NewProjectForm() {
  const [state, action, pending] = useActionState(createProject, undefined);
  return (
    <form action={action} className="flex flex-col gap-2.5">
      <label className="sr-only" htmlFor="np-name">Project name</label>
      <input id="np-name" name="name" required placeholder="Project name" className={`${field.input} h-11 text-sm`} />
      <div className="flex gap-2">
        <label className="sr-only" htmlFor="np-start">Start date</label>
        <input
          id="np-start"
          name="startDate"
          type="date"
          required
          defaultValue={new Date().toISOString().slice(0, 10)}
          className={`${field.input} h-11 text-sm`}
        />
        <button type="submit" disabled={pending} className={btn.primary}>
          {pending ? "Creating…" : "Create"}
        </button>
      </div>
      <FormError message={state?.error} />
    </form>
  );
}
