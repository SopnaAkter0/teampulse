import { Suspense } from "react";
import { Sidebar } from "@/components/sidebar";
import { listProjects, requireUser, toEngine } from "@/lib/dal";
import { computeSchedule, finishDate, formatLong, workingDayDate } from "@/lib/engine";

// Every page here reads the session cookie, so navigations wait on the server.
export const instant = false;

async function Frame({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const projects = await listProjects(user.id);
  const first = projects[0] ?? null;

  // Next milestone: the next critical task to start in the first project.
  let milestone: { project: string; label: string; date: string } | null = null;
  if (first && first.tasks.length) {
    const { tasks, deps } = toEngine(first);
    const s = computeSchedule(tasks, deps);
    const today = new Date();
    const upcoming = s.criticalPath.find((id) => workingDayDate(first.startDate, s.tasks[id].es) >= today);
    if (upcoming) {
      const t = tasks.find((x) => x.id === upcoming)!;
      milestone = { project: first.name, label: `${t.name} starts`, date: formatLong(workingDayDate(first.startDate, s.tasks[upcoming].es)) };
    } else {
      milestone = { project: first.name, label: "Finish", date: formatLong(finishDate(first.startDate, s.totalDays)) };
    }
  }

  return (
    <>
      <Sidebar defaultProjectId={first?.id ?? null} milestone={milestone} />
      <main className="flex min-w-0 flex-1 flex-col gap-6 px-5 py-8 md:px-9 md:pb-10">{children}</main>
    </>
  );
}

function FrameSkeleton() {
  return (
    <>
      <div className="w-full bg-panel-2 md:w-[232px]" />
      <main className="flex flex-1 flex-col gap-6 px-9 py-8" aria-busy="true">
        <div className="h-10 w-2/3 animate-pulse rounded-xl bg-line" />
        <div className="h-40 animate-pulse rounded-[22px] bg-line" />
        <div className="h-72 animate-pulse rounded-[22px] bg-line" />
      </main>
    </>
  );
}

export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="min-h-screen p-3 md:p-6">
      <div className="mx-auto flex min-h-[calc(100vh-48px)] max-w-[1400px] flex-col overflow-hidden rounded-[28px] bg-panel shadow-[0_12px_40px_rgba(19,20,58,.06)] md:flex-row">
        <Suspense fallback={<FrameSkeleton />}>
          <Frame>{children}</Frame>
        </Suspense>
      </div>
    </div>
  );
}
