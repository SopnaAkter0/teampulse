import Link from "next/link";
import type { ReactNode } from "react";
import type { RiskLevel } from "@/lib/engine";

export function cx(...parts: (string | false | null | undefined)[]) {
  return parts.filter(Boolean).join(" ");
}

export function LogoMark({ size = 44 }: { size?: number }) {
  return (
    <span
      className="flex shrink-0 items-center justify-center rounded-xl bg-ink"
      style={{ width: size, height: size }}
    >
      <svg width={size * 0.45} height={size * 0.45} viewBox="0 0 20 20" aria-hidden="true">
        <circle cx="6" cy="6" r="2.4" fill="#C6F062" />
        <circle cx="14" cy="6" r="2.4" fill="#fff" />
        <circle cx="6" cy="14" r="2.4" fill="#fff" />
        <circle cx="14" cy="14" r="2.4" fill="#fff" />
      </svg>
    </span>
  );
}

export function Logo({ href = "/" }: { href?: string }) {
  return (
    <Link href={href} className="flex items-center gap-3 text-ink no-underline">
      <LogoMark />
      <span className="text-lg font-extrabold tracking-tight">TeamPulse</span>
    </Link>
  );
}

const TEAM_COLORS: Record<string, string> = {
  product: "bg-[#E3E8FF] text-[#3446B8]",
  design: "bg-violet-soft text-[#5B3FC4]",
  engineering: "bg-[#E4F6D2] text-lime-ink",
  qa: "bg-warn-soft text-warn-ink",
  support: "bg-[#EEEEF3] text-[#4E5068]",
  marketing: "bg-[#F6E3FA] text-[#8A2E9E]",
};

export function TeamTag({ team }: { team: string }) {
  const color = TEAM_COLORS[team.toLowerCase()] ?? "bg-[#EEEEF3] text-[#4E5068]";
  return <span className={cx("rounded-lg px-2.5 py-0.5 text-xs font-medium", color)}>{team}</span>;
}

export function SlackChip({ slack, className }: { slack: number; className?: string }) {
  return slack === 0 ? (
    <span className={cx("rounded-lg bg-crit-soft px-2.5 py-0.5 text-xs font-semibold text-crit-ink", className)}>
      Critical
    </span>
  ) : (
    <span className={cx("rounded-lg bg-lime-soft px-2.5 py-0.5 text-xs font-semibold text-lime-ink", className)}>
      {slack}d slack
    </span>
  );
}

const RISK_STYLE: Record<RiskLevel, string> = {
  HIGH: "bg-crit-soft text-crit-ink",
  MEDIUM: "bg-warn-soft text-warn-ink",
  LOW: "bg-ok-soft text-ok-ink",
};
const RISK_LABEL: Record<RiskLevel, string> = { HIGH: "High", MEDIUM: "Medium", LOW: "Low" };

export function RiskChip({ level, score }: { level: RiskLevel; score: number }) {
  return (
    <span className={cx("whitespace-nowrap rounded-lg px-2.5 py-1 text-xs font-semibold", RISK_STYLE[level])}>
      {RISK_LABEL[level]} · {score}
    </span>
  );
}

export function DelayChip({ days }: { days: number }) {
  return <span className="rounded-lg bg-ink px-2 py-0.5 text-xs font-bold text-lime">+{days}d</span>;
}

export function ProgressRing({ percent, label, tone = "lime" }: { percent: number; label: string; tone?: "lime" | "violet" }) {
  const c = 2 * Math.PI * 34;
  const filled = Math.max(0, Math.min(100, percent)) / 100 * c;
  return (
    <div className="relative h-[84px] w-[84px] shrink-0">
      <svg width="84" height="84" viewBox="0 0 84 84" aria-hidden="true">
        <circle cx="42" cy="42" r="34" fill="none" stroke={tone === "lime" ? "#EEF1DC" : "#ECEAFE"} strokeWidth="9" />
        <circle
          cx="42" cy="42" r="34" fill="none"
          stroke={tone === "lime" ? "#B5E34A" : "#B9AEFF"}
          strokeWidth="9" strokeLinecap="round"
          strokeDasharray={`${filled} ${c}`}
          transform="rotate(-90 42 42)"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-[19px] font-extrabold">{Math.round(percent)}%</span>
        <span className="text-[10px] text-muted">{label}</span>
      </div>
    </div>
  );
}

export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cx("rounded-[22px] border border-line bg-white p-6", className)}>{children}</div>;
}

export function PageHeader({
  eyebrow,
  title,
  subtitle,
  actions,
}: {
  eyebrow?: ReactNode;
  title: ReactNode;
  subtitle?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-5">
      <div className="flex flex-col gap-2">
        {eyebrow && <span className="text-sm text-muted">{eyebrow}</span>}
        <h1 className="m-0 text-4xl font-extrabold leading-[1.05] tracking-[-0.035em] md:text-[44px]">{title}</h1>
        {subtitle && <p className="m-0 text-base text-muted">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2.5">{actions}</div>}
    </header>
  );
}

export const btn = {
  primary:
    "inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border-0 bg-lime px-5 text-sm font-bold text-ink no-underline hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-60",
  dark:
    "inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border-0 bg-ink px-5 text-sm font-bold text-white no-underline hover:bg-ink-2 disabled:cursor-not-allowed disabled:opacity-60",
  outline:
    "inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border border-line-3 bg-white px-5 text-sm font-semibold text-ink no-underline hover:bg-panel disabled:opacity-60",
  ghost:
    "inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border-0 bg-line px-5 text-sm font-semibold text-body hover:bg-line-2",
  icon:
    "inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border-0 bg-transparent text-subtle hover:bg-panel hover:text-ink",
};

export const field = {
  label: "flex flex-col gap-1.5 text-[13px] font-semibold",
  input:
    "h-12 w-full min-w-0 rounded-[14px] border border-line-2 bg-white px-4 text-[15px] font-normal text-ink placeholder:text-subtle focus:border-ink focus:outline-none",
  select:
    "h-12 w-full rounded-[14px] border border-line-2 bg-white px-3 text-[15px] font-normal text-ink focus:border-ink focus:outline-none",
};

export function FormError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <div role="alert" className="flex gap-2.5 rounded-[14px] bg-crit-soft px-3.5 py-3 text-[13px] leading-relaxed text-crit-deep">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="mt-px shrink-0" aria-hidden="true">
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v6M12 16.5h.01" />
      </svg>
      <span>{message}</span>
    </div>
  );
}

export function EmptyState({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-[22px] border border-dashed border-line-3 bg-panel-2 px-6 py-12 text-center">
      <span className="text-lg font-bold">{title}</span>
      {children}
    </div>
  );
}
