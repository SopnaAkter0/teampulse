import { AuthShell } from "@/components/auth-shell";
import { SignInForm } from "@/components/forms/auth-forms";

export const metadata = { title: "Sign in" };

const bars = [
  { name: "API design", left: 12, width: 10, crit: true },
  { name: "Backend build", left: 22, width: 40, crit: true },
  { name: "Frontend build", left: 32, width: 25, crit: false, slack: 5 },
  { name: "Integration", left: 62, width: 15, crit: true },
  { name: "Store launch", left: 90, width: 6, crit: true },
];

export default function SignInPage() {
  return (
    <AuthShell
      aside={
        <>
          <div className="flex max-w-[460px] flex-col gap-3.5">
            <span className="self-start rounded-lg bg-lime px-2.5 py-1 text-xs font-bold text-ink">What-if simulator</span>
            <h2 className="m-0 text-4xl leading-[1.1] font-extrabold tracking-[-0.03em]">Know the deadline impact before you commit.</h2>
            <p className="m-0 text-base leading-normal text-on-ink">
              Delay any task and see which work moves, how much slack absorbs, and when you will really launch.
            </p>
          </div>
          <div className="flex flex-col gap-3.5 rounded-[20px] bg-ink-2 p-[22px]" aria-hidden="true">
            <div className="flex justify-between text-[13px] text-on-ink">
              <span>Demo project</span>
              <span>Backend build +4d</span>
            </div>
            <div className="grid grid-cols-[110px_minmax(0,1fr)] items-center gap-x-3.5 gap-y-2.5 text-xs text-[#E4E5F4]">
              {bars.map((b) => (
                <div key={b.name} className="contents">
                  <span>{b.name}</span>
                  <div className="relative h-3.5">
                    <span className={`absolute h-3.5 rounded-[5px] ${b.crit ? "bg-crit" : "bg-violet"}`} style={{ left: `${b.left}%`, width: `${b.width}%` }} />
                    {b.slack && (
                      <span className="absolute h-3.5 rounded-r-[5px] bg-lime opacity-55" style={{ left: `${b.left + b.width}%`, width: `${b.slack}%` }} />
                    )}
                  </div>
                </div>
              ))}
            </div>
            <div className="flex flex-wrap gap-2.5">
              <span className="rounded-[9px] bg-lime px-3 py-1.5 text-[13px] font-bold text-ink">2 days absorbed by slack</span>
              <span className="rounded-[9px] bg-crit-soft px-3 py-1.5 text-[13px] font-bold text-crit-ink">Launch +2 days</span>
            </div>
          </div>
        </>
      }
    >
      <SignInForm />
    </AuthShell>
  );
}
