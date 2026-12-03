import { redirect } from "next/navigation";
import { Suspense, type ReactNode } from "react";
import { getCurrentUser } from "@/lib/dal";
import { Logo } from "./ui";

async function RedirectIfSignedIn() {
  if (await getCurrentUser()) redirect("/dashboard");
  return null;
}

export function AuthShell({ children, aside, topRight }: { children: ReactNode; aside: ReactNode; topRight?: ReactNode }) {
  return (
    <div className="flex min-h-screen p-3 md:p-6">
      <Suspense fallback={null}>
        <RedirectIfSignedIn />
      </Suspense>
      <div className="mx-auto flex max-w-[1400px] flex-1 flex-wrap overflow-hidden rounded-[28px] bg-panel shadow-[0_12px_40px_rgba(19,20,58,.06)]">
        <main className="flex min-w-0 flex-[1_1_460px] flex-col gap-8 px-6 py-10 md:px-12">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Logo />
            {topRight}
          </div>
          <div className="flex grow items-center justify-center">{children}</div>
        </main>
        <aside className="m-4 flex min-w-0 flex-[1_1_460px] flex-col justify-center gap-10 rounded-3xl bg-ink p-8 text-white md:p-12">
          {aside}
        </aside>
      </div>
    </div>
  );
}
