"use client";

import { useState } from "react";
import { cx } from "@/components/ui";

const SLACK = 2;
const TOTAL = 48;
const MAX_DELAY = 8;
const LAUNCH_DATES = ["Mon, Mar 1", "Tue, Mar 2", "Wed, Mar 3", "Thu, Mar 4", "Fri, Mar 5", "Mon, Mar 8", "Tue, Mar 9"];

const TASKS = [
  { name: "Requirements", start: 0, len: 5, crit: true },
  { name: "UX design", start: 5, len: 8, slack: 3 },
  { name: "API design", start: 5, len: 4, crit: true },
  { name: "Backend build", start: 9, len: 14, backend: true },
  { name: "Frontend build", start: 13, len: 10, slack: 2 },
  { name: "Integration", start: 25, len: 6, crit: true, downstream: true, tag: true },
  { name: "QA testing", start: 31, len: 5, crit: true, downstream: true },
  { name: "Store launch", start: 36, len: 2, crit: true, downstream: true },
];

const pct = (days: number) => `${(days / TOTAL) * 100}%`;
const days = (n: number) => `${n} ${n === 1 ? "day" : "days"}`;

export function LandingTimeline({ initialDelay = 4 }: { initialDelay?: number }) {
  const [delay, setDelay] = useState(initialDelay);
  const impact = Math.max(0, delay - SLACK);
  const absorbed = Math.min(delay, SLACK);

  return (
    <div className="flex flex-wrap gap-6 p-5 md:p-7">
      <div className="flex min-w-0 flex-[999_1_600px] flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-col gap-0.5">
            <span className="text-base font-bold">Mobile App Launch</span>
            <span className="text-xs text-muted">8 tasks · baseline launch Mon, Mar 1</span>
          </div>
          <div className="flex items-center gap-1.5 rounded-[14px] bg-panel p-1.5">
            <span className="px-2 text-xs font-semibold text-body">Delay Backend build</span>
            <button
              type="button"
              aria-label="Remove one day of delay"
              onClick={() => setDelay((d) => Math.max(0, d - 1))}
              disabled={delay === 0}
              className="h-8 w-8 rounded-[10px] border border-line-2 bg-white text-lg font-semibold text-ink transition hover:bg-panel-2 disabled:opacity-40"
            >
              −
            </button>
            <output aria-live="polite" className="min-w-[54px] rounded-[10px] bg-ink py-[7px] text-center text-[13px] font-bold text-lime">
              +{delay}d
            </output>
            <button
              type="button"
              aria-label="Add one day of delay"
              onClick={() => setDelay((d) => Math.min(MAX_DELAY, d + 1))}
              disabled={delay === MAX_DELAY}
              className="h-8 w-8 rounded-[10px] border border-line-2 bg-white text-lg font-semibold text-ink transition hover:bg-panel-2 disabled:opacity-40"
            >
              +
            </button>
          </div>
        </div>

        <div className="grid grid-cols-[104px_minmax(0,1fr)] items-center gap-x-4 gap-y-2.5 text-[13px] md:grid-cols-[132px_minmax(0,1fr)]" aria-hidden="true">
          <span />
          <div className="grid grid-cols-8 text-[10px] font-bold tracking-[0.06em] text-subtle">
            {Array.from({ length: 8 }, (_, i) => <span key={i}>WK {i + 1}</span>)}
          </div>
          {TASKS.map((t) => {
            const start = t.downstream ? t.start + impact : t.start;
            const len = t.backend ? t.len + delay : t.len;
            const crit = t.crit || (t.backend && delay >= SLACK);
            const slack = t.backend ? Math.max(0, SLACK - delay) : (t.slack ?? 0);
            return (
              <div key={t.name} className="contents">
                <span className={cx("truncate", t.backend ? "font-bold text-ink" : "font-medium text-body")}>{t.name}</span>
                <div className="tp-weeks relative h-6">
                  <span
                    className={cx(
                      "absolute top-[3px] h-[18px] rounded-md transition-all duration-300",
                      crit ? "bg-crit" : "bg-violet",
                      t.backend && "shadow-[0_0_0_2px_#fff,0_0_0_4px_#13143A]",
                    )}
                    style={{ left: pct(start), width: pct(len) }}
                  />
                  {slack > 0 && (
                    <span className="tp-slack absolute top-[3px] h-[18px] rounded-r-md transition-all duration-300" style={{ left: pct(start + len), width: pct(slack) }} />
                  )}
                  {t.tag && impact > 0 && (
                    <span
                      className="absolute top-[3px] rounded-[5px] bg-crit-soft px-1.5 py-px text-[11px] font-bold text-crit-ink transition-all duration-300"
                      style={{ left: `calc(${pct(start + len)} + 6px)` }}
                    >
                      +{impact}d
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex flex-wrap gap-4 pt-1 text-xs text-muted">
          <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-[3px] bg-crit" />Critical path</span>
          <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-[3px] bg-violet" />Has slack</span>
          <span className="flex items-center gap-1.5"><span className="tp-slack h-2.5 w-2.5 rounded-[3px]" />Slack left</span>
        </div>
      </div>

      <div className="flex flex-[1_1_260px] flex-col gap-3">
        <div className={cx("flex flex-col gap-1 rounded-[18px] p-5 transition-colors", impact === 0 ? "bg-lime-soft text-lime-deep" : "bg-crit-soft text-crit-deep")}>
          <span className="text-[13px] font-semibold">Deadline impact</span>
          <span className="font-display text-[40px] leading-[1.1] font-bold tracking-[-0.03em]">{impact === 0 ? "On time" : `+${days(impact)}`}</span>
          <span className="text-[13px]">Launch: {LAUNCH_DATES[impact]}{impact === 0 && " (unchanged)"}</span>
        </div>
        <div className="flex flex-col gap-2 rounded-[18px] bg-lime-soft p-5 text-lime-deep">
          <span className="text-[13px] font-semibold">Absorbed by slack</span>
          <span className="font-display text-[32px] font-bold tracking-[-0.03em]">{absorbed} of {days(delay)}</span>
          <span className="h-2 overflow-hidden rounded-full bg-white">
            <span className="block h-full rounded-full bg-lime-ink transition-all duration-300" style={{ width: delay === 0 ? "0%" : `${(absorbed / delay) * 100}%` }} />
          </span>
        </div>
        <div className="flex flex-col gap-1 rounded-[18px] bg-panel p-5">
          <span className="text-[13px] text-muted">What changed</span>
          <span className="text-base leading-snug font-bold">
            {delay >= SLACK ? "Backend build is now critical. Every extra day moves the launch." : `Backend build still has ${days(SLACK - delay)} of slack.`}
          </span>
        </div>
      </div>
    </div>
  );
}
