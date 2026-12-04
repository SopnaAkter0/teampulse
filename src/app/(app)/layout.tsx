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
      <main className="flex min-h-[calc(100vh-28px)] min-w-0 flex-1 flex-col gap-6 rounded-[28px] bg-panel px-5 py-7 md:px-9 md:py-8">{children}</main>
    </>
  );
}

function FrameSkeleton() {
  return (
    <>
      <div className="h-20 w-full rounded-[28px] bg-panel md:h-auto md:w-[248px]" />
      <main className="flex min-h-[calc(100vh-28px)] flex-1 flex-col gap-6 rounded-[28px] bg-panel px-9 py-8" aria-busy="true">
        <div className="h-10 w-2/3 animate-pulse rounded-xl bg-line" />
        <div className="h-40 animate-pulse rounded-[22px] bg-line" />
        <div className="h-72 animate-pulse rounded-[22px] bg-line" />
      </main>
    </>
  );
}

export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="flex min-h-screen flex-col gap-3.5 p-3.5 md:flex-row md:items-start">
      <Suspense fallback={<FrameSkeleton />}>
        <Frame>{children}</Frame>
      </Suspense>
    </div>
  );
}
