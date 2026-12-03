import Link from "next/link";
import { AuthShell } from "@/components/auth-shell";
import { SignUpForm } from "@/components/forms/auth-forms";

export const metadata = { title: "Create account" };

const steps = [
  { title: "Add tasks and durations", body: "Name each piece of work and estimate it in working days." },
  { title: "Link what waits on what", body: "Loops are caught before they break the plan." },
  { title: "See the date and the risks", body: "Critical path, slack and risk scores update as you edit." },
];

export default function SignUpPage() {
  return (
    <AuthShell
      topRight={
        <span className="text-sm text-muted">
          Have an account? <Link href="/signin" className="font-semibold text-link hover:text-link-hover">Sign in</Link>
        </span>
      }
      aside={
        <>
          <div className="flex max-w-[460px] flex-col gap-3.5">
            <span className="self-start rounded-lg bg-lime px-2.5 py-1 text-xs font-bold text-ink">Set up in minutes</span>
            <h2 className="m-0 text-4xl leading-[1.1] font-extrabold tracking-[-0.03em]">From task list to critical path in three steps.</h2>
          </div>
          <ol className="m-0 flex max-w-[480px] list-none flex-col gap-3.5 p-0">
            {steps.map((s, i) => (
              <li key={s.title} className="flex items-start gap-4 rounded-[18px] bg-ink-2 p-[18px]">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-lime font-extrabold text-ink">{i + 1}</span>
                <div className="flex flex-col gap-1">
                  <span className="text-[15px] font-bold">{s.title}</span>
                  <span className="text-sm leading-snug text-on-ink">{s.body}</span>
                </div>
              </li>
            ))}
          </ol>
        </>
      }
    >
      <SignUpForm />
    </AuthShell>
  );
}
