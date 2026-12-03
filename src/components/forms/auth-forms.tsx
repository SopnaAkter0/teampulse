"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { requestPasswordReset, signIn, signUp } from "@/app/actions/auth";
import { EyeIcon, EyeOffIcon, LockIcon, MailIcon } from "@/components/icons";
import { btn, cx, field, FormError } from "@/components/ui";

function PasswordInput({
  id,
  autoComplete,
  placeholder,
  onChange,
}: {
  id: string;
  autoComplete: string;
  placeholder: string;
  onChange?: (v: string) => void;
}) {
  const [show, setShow] = useState(false);
  return (
    <div className="flex h-12 items-center rounded-[14px] border border-line-2 bg-white pr-1.5 pl-4 focus-within:border-ink">
      <input
        id={id}
        name="password"
        type={show ? "text" : "password"}
        required
        autoComplete={autoComplete}
        placeholder={placeholder}
        onChange={(e) => onChange?.(e.target.value)}
        className="min-w-0 flex-1 border-0 bg-transparent text-[15px] text-ink outline-none placeholder:text-subtle"
      />
      <button
        type="button"
        onClick={() => setShow((s) => !s)}
        aria-label={show ? "Hide password" : "Show password"}
        aria-pressed={show}
        className={btn.icon}
      >
        {show ? <EyeOffIcon /> : <EyeIcon />}
      </button>
    </div>
  );
}

export function SignInForm() {
  const [state, action, pending] = useActionState(signIn, undefined);
  return (
    <form action={action} aria-label="Sign in" className="flex w-full max-w-[420px] flex-col gap-5">
      <div className="flex flex-col gap-2.5">
        <h1 className="m-0 text-[44px] leading-[1.05] font-extrabold tracking-[-0.035em]">Welcome back.</h1>
        <p className="m-0 text-base text-muted">Sign in to see where your projects stand today.</p>
      </div>
      <label className={field.label}>
        Work email
        <input name="email" type="email" required autoComplete="email" defaultValue={state?.fields?.email} placeholder="you@company.com" className={field.input} />
      </label>
      <div className="flex flex-col gap-1.5">
        <div className="flex items-baseline justify-between">
          <label htmlFor="pw" className="text-[13px] font-semibold">Password</label>
          <Link href="/forgot-password" className="text-[13px] font-semibold text-link hover:text-link-hover">Forgot password?</Link>
        </div>
        <PasswordInput id="pw" autoComplete="current-password" placeholder="Your password" />
      </div>
      <label className="flex items-center gap-2.5 text-sm text-body">
        <input type="checkbox" name="remember" defaultChecked className="h-[18px] w-[18px]" />
        Keep me signed in for 30 days
      </label>
      <FormError message={state?.error} />
      <button type="submit" disabled={pending} className={cx(btn.primary, "h-[52px] text-base")}>
        {pending ? "Signing in…" : "Sign in"}
      </button>
      <p className="m-0 text-center text-sm text-muted">
        New to TeamPulse? <Link href="/signup" className="font-semibold text-link hover:text-link-hover">Create an account</Link>
      </p>
    </form>
  );
}

function strength(pw: string) {
  let s = 0;
  if (pw.length >= 8) s++;
  if (pw.length >= 12) s++;
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) s++;
  if (/\d/.test(pw) && /[^A-Za-z0-9]/.test(pw)) s++;
  return pw.length < 8 ? Math.min(s, 1) : s;
}
const STRENGTH = [
  { text: "Use at least 8 characters", cls: "text-muted" },
  { text: "Too short", cls: "text-crit-ink" },
  { text: "Fair · mix in upper and lower case", cls: "text-warn-ink" },
  { text: "Good · add a symbol or number to make it strong", cls: "text-lime-ink" },
  { text: "Strong password", cls: "text-lime-ink" },
];

export function SignUpForm() {
  const [state, action, pending] = useActionState(signUp, undefined);
  const [pw, setPw] = useState("");
  const score = pw ? Math.max(1, strength(pw)) : 0;

  return (
    <form action={action} aria-label="Create account" className="flex w-full max-w-[440px] flex-col gap-[18px]">
      <div className="flex flex-col gap-2.5">
        <h1 className="m-0 text-[44px] leading-[1.05] font-extrabold tracking-[-0.035em]">Plan with fewer surprises.</h1>
        <p className="m-0 text-base text-muted">Create your workspace. A demo project is ready when you arrive.</p>
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <label className={field.label}>
          Full name
          <input name="name" required autoComplete="name" defaultValue={state?.fields?.name} placeholder="Sam Rivera" className={field.input} />
        </label>
        <label className={field.label}>
          Workspace name
          <input name="workspace" required defaultValue={state?.fields?.workspace} placeholder="Product team" className={field.input} />
        </label>
      </div>
      <label className={field.label}>
        Work email
        <input name="email" type="email" required autoComplete="email" defaultValue={state?.fields?.email} placeholder="you@company.com" className={field.input} />
      </label>
      <div className="flex flex-col gap-2">
        <label htmlFor="newpw" className="text-[13px] font-semibold">Password</label>
        <PasswordInput id="newpw" autoComplete="new-password" placeholder="At least 8 characters" onChange={setPw} />
        <div className="grid grid-cols-4 gap-1.5" aria-hidden="true">
          {[1, 2, 3, 4].map((i) => (
            <span key={i} className={cx("h-1.5 rounded-full", i <= score ? (score <= 1 ? "bg-crit" : score === 2 ? "bg-[#E7B23A]" : "bg-[#9BCB2E]") : "bg-[#E4E5F4]")} />
          ))}
        </div>
        <span className={cx("text-xs font-semibold", STRENGTH[score].cls)} aria-live="polite">{STRENGTH[score].text}</span>
      </div>
      <label className="flex items-start gap-2.5 text-sm leading-snug text-body">
        <input type="checkbox" name="terms" required className="mt-px h-[18px] w-[18px] shrink-0" />
        <span>I agree to the Terms and Privacy Policy.</span>
      </label>
      <FormError message={state?.error} />
      <button type="submit" disabled={pending} className={cx(btn.primary, "h-[52px] text-base")}>
        {pending ? "Creating your workspace…" : "Create account"}
      </button>
    </form>
  );
}

export function ForgotPasswordForm() {
  const [state, action, pending] = useActionState(requestPasswordReset, undefined);
  const [again, setAgain] = useState(0);
  const sent = state?.sent && again === 0;

  return (
    <div className="flex w-full max-w-[480px] flex-col gap-[22px] rounded-[28px] border border-line bg-white p-8 md:p-10">
      {sent ? (
        <div role="status" className="flex flex-col gap-[22px]">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-lime text-ink"><MailIcon size={26} /></span>
          <div className="flex flex-col gap-2.5">
            <h1 className="m-0 text-[34px] leading-[1.1] font-extrabold tracking-[-0.03em]">Check your inbox</h1>
            <p className="m-0 text-[15px] leading-normal text-muted">
              If an account exists for that email, a reset link is on its way. It expires in 30 minutes.
            </p>
          </div>
          <button type="button" onClick={() => setAgain((n) => n + 1)} className={cx(btn.outline, "h-[52px] text-[15px]")}>
            Didn&apos;t get it? Try again
          </button>
        </div>
      ) : (
        <form action={(fd) => { setAgain(0); action(fd); }} className="flex flex-col gap-[22px]">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-column text-ink"><LockIcon size={26} /></span>
          <div className="flex flex-col gap-2.5">
            <h1 className="m-0 text-[34px] leading-[1.1] font-extrabold tracking-[-0.03em]">Reset your password</h1>
            <p className="m-0 text-[15px] leading-normal text-muted">
              Enter the email you signed up with. We&apos;ll send a link that works for 30 minutes.
            </p>
          </div>
          <label className={field.label}>
            Work email
            <input name="email" type="email" required autoComplete="email" placeholder="you@company.com" className={field.input} />
          </label>
          <FormError message={state?.error} />
          <button type="submit" disabled={pending} className={cx(btn.primary, "h-[52px] text-base")}>
            {pending ? "Sending…" : "Send reset link"}
          </button>
        </form>
      )}
      <Link href="/signin" className="flex items-center gap-1.5 self-center text-sm font-semibold text-link hover:text-link-hover">
        ← Back to sign in
      </Link>
    </div>
  );
}
