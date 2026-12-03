"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "@/app/actions/auth";
import { DashboardIcon, LogoutIcon, PlanIcon, ScenariosIcon, SimulatorIcon, TimelineIcon } from "./icons";
import { cx, Logo } from "./ui";

export function Sidebar({
  defaultProjectId,
  milestone,
}: {
  defaultProjectId: string | null;
  milestone: { project: string; label: string; date: string } | null;
}) {
  const pathname = usePathname();
  const match = /^\/projects\/([^/]+)/.exec(pathname);
  const projectId = match?.[1] ?? defaultProjectId;

  const items = [
    { href: "/dashboard", label: "Dashboard", icon: DashboardIcon, active: pathname === "/dashboard" },
    ...(projectId
      ? [
          { href: `/projects/${projectId}`, label: "Plan", icon: PlanIcon, active: pathname === `/projects/${projectId}` },
          { href: `/projects/${projectId}/timeline`, label: "Timeline", icon: TimelineIcon, active: pathname.endsWith("/timeline") },
          { href: `/projects/${projectId}/simulator`, label: "Simulator", icon: SimulatorIcon, active: pathname.endsWith("/simulator") },
          { href: `/projects/${projectId}/scenarios`, label: "Scenarios", icon: ScenariosIcon, active: pathname.endsWith("/scenarios") },
        ]
      : []),
  ];

  return (
    <aside className="flex w-full flex-col gap-7 border-b border-[#E4E5F4] bg-panel-2 px-[18px] py-7 md:w-[232px] md:shrink-0 md:border-r md:border-b-0">
      <div className="px-2">
        <Logo href="/dashboard" />
      </div>
      <nav aria-label="Main" className="flex flex-wrap gap-1 md:flex-col">
        {items.map(({ href, label, icon: Icon, active }) => (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={cx(
              "flex items-center gap-3 rounded-xl px-3.5 py-[11px] text-sm no-underline",
              active ? "bg-lime font-semibold text-ink" : "font-medium text-body hover:bg-[#EEEFFB]",
            )}
          >
            <Icon />
            {label}
          </Link>
        ))}
      </nav>
      <div className="hidden grow md:block" />
      {milestone && (
        <div className="hidden flex-col gap-2.5 rounded-[18px] bg-ink p-[18px] text-white md:flex">
          <span className="text-[13px] text-on-ink">Next milestone</span>
          <span className="text-base font-bold">{milestone.label}</span>
          <span className="text-[13px] font-semibold text-lime">
            {milestone.date} · {milestone.project}
          </span>
        </div>
      )}
      <form action={signOut}>
        <button
          type="submit"
          className="flex w-full cursor-pointer items-center gap-3 rounded-xl border-0 bg-transparent px-3.5 py-2.5 text-sm text-body hover:bg-[#EEEFFB]"
        >
          <LogoutIcon />
          Sign out
        </button>
      </form>
    </aside>
  );
}
