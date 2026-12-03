"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/lib/db";
import { createDemoProject } from "@/lib/seed-demo";
import { createSession, deleteSession } from "@/lib/session";

export type AuthState = { error?: string; fields?: Record<string, string> } | undefined;

const signUpSchema = z.object({
  name: z.string().trim().min(1, "Enter your name").max(80),
  workspace: z.string().trim().min(1, "Name your workspace").max(80),
  email: z.email("Enter a valid email").transform((e) => e.toLowerCase()),
  password: z.string().min(8, "Use at least 8 characters").max(200),
  terms: z.literal("on", { error: "Accept the terms to continue" }),
});

export async function signUp(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const raw = Object.fromEntries(formData) as Record<string, string>;
  const parsed = signUpSchema.safeParse(raw);
  const fields = { name: raw.name ?? "", workspace: raw.workspace ?? "", email: raw.email ?? "" };
  if (!parsed.success) return { error: parsed.error.issues[0].message, fields };

  const { name, workspace, email, password } = parsed.data;
  if (await db.user.findUnique({ where: { email } })) {
    return { error: "An account with this email already exists. Sign in instead.", fields };
  }

  const user = await db.user.create({
    data: { name, workspace, email, passwordHash: await bcrypt.hash(password, 10) },
  });
  await createDemoProject(db, user.id);
  await createSession(user.id, true);
  redirect("/dashboard");
}

const signInSchema = z.object({
  email: z.email("Enter a valid email").transform((e) => e.toLowerCase()),
  password: z.string().min(1, "Enter your password"),
});

export async function signIn(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const raw = Object.fromEntries(formData) as Record<string, string>;
  const parsed = signInSchema.safeParse(raw);
  const fields = { email: raw.email ?? "" };
  if (!parsed.success) return { error: parsed.error.issues[0].message, fields };

  const user = await db.user.findUnique({ where: { email: parsed.data.email } });
  const ok = user && (await bcrypt.compare(parsed.data.password, user.passwordHash));
  if (!ok) return { error: "That email and password don't match.", fields };

  await createSession(user.id, raw.remember === "on");
  redirect("/dashboard");
}

export async function signOut() {
  await deleteSession();
  redirect("/signin");
}

export type ResetState = { sent?: boolean; error?: string } | undefined;

/**
 * MVP: no email provider is configured, so this only validates the address and shows the
 * same confirmation whether or not an account exists (never reveal which emails are registered).
 */
export async function requestPasswordReset(_prev: ResetState, formData: FormData): Promise<ResetState> {
  const parsed = z.email().safeParse(String(formData.get("email") ?? ""));
  if (!parsed.success) return { error: "Enter a valid email" };
  return { sent: true };
}
