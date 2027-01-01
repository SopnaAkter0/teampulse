import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRightIcon, CalendarIcon, PlanIcon, ScenariosIcon, SimulatorIcon, TimelineIcon, WarningIcon } from "@/components/icons";
import { LandingTimeline } from "@/components/landing-timeline";
import { Reviews } from "@/components/reviews";
import { cx, LogoMark } from "@/components/ui";

const nav = [
  ["#features", "Features"],
  ["#how", "How it works"],
  ["#simulator", "Simulator"],
  ["#reviews", "Reviews"],
  ["#faq", "FAQ"],
] as const;

const highlights = [
  { value: "Seconds", label: "from task list to critical path" },
  { value: "0–100", label: "explainable risk score per task" },
  { value: "Live", label: "recalculation while you drag a delay" },
  { value: "Safe", label: "scenarios never overwrite the baseline" },
];

const examples = [
  { tag: "Absorbed", tagCls: "bg-lime-soft text-lime-ink", bar: "bg-lime-ink", fill: "4%", title: "Release docs +8 days", body: "10 days of slack. The launch date doesn't move.", impact: "0 days" },
  { tag: "Partly absorbed", tagCls: "bg-warn-soft text-warn-ink", bar: "bg-[#F5B83D]", fill: "50%", title: "Backend build +4 days", body: "2 days of slack. The launch moves 2 days.", impact: "2 days" },
  { tag: "Full impact", tagCls: "bg-crit-soft text-crit-ink", bar: "bg-crit", fill: "100%", title: "Integration +3 days", body: "On the critical path. The launch moves 3 days.", impact: "3 days" },
];

const faqs = [
  { q: "What is the critical path?", a: "The longest chain of dependent tasks in your project. Its total length is your project's duration, so any delay on it delays the finish date." },
  { q: "Does a simulation change my real plan?", a: "No. Delays in the simulator are temporary until you save them as a scenario, and scenarios never overwrite the baseline." },
  { q: "How is the risk score worked out?", a: "It combines how little slack a task has, how many tasks depend on it, and the uncertainty you set for its estimate. Each score lists its main reason." },
  { q: "Which dependency types are supported?", a: "Finish-to-start: a task begins once the tasks before it are done. This covers most real project plans." },
];

const h2 = "m-0 font-display text-[40px] leading-[1.02] font-bold tracking-[-0.04em] md:text-[54px]";
const section = "rounded-[32px] px-6 py-16 md:py-24";
const inner = "mx-auto w-full max-w-[1280px]";
const pill = "self-start rounded-full px-3 py-[5px] text-[13px] font-bold";
const card = "flex flex-col gap-3.5 rounded-[28px] border border-line bg-white p-8 transition duration-300 hover:-translate-y-1 hover:shadow-[0_24px_50px_-16px_rgba(19,20,58,.18)]";
const iconBox = "flex h-[52px] w-[52px] items-center justify-center rounded-2xl";

function Arrow({ className = "text-lime" }: { className?: string }) {
  return <ArrowRightIcon size={16} strokeWidth={2.4} className={className} />;
}

function FeatureCard({ icon, iconCls, title, children, className }: { icon: ReactNode; iconCls: string; title: string; children: ReactNode; className?: string }) {
  return (
    <article className={cx(card, className)}>
      <span className={cx(iconBox, iconCls)}>{icon}</span>
      <h3 className="mt-2 mb-0 text-[21px] font-bold">{title}</h3>
      {children}
    </article>
  );
}

export default function LandingPage() {
  return (
    <div className="flex flex-col gap-3.5 p-3.5">
      {/* Nav */}
      <header className="sticky top-3.5 z-30 flex flex-wrap items-center justify-between gap-4 rounded-[22px] border border-white bg-panel/85 py-3 pr-3 pl-5 backdrop-blur-xl">
        <Link href="/" className="flex items-center gap-3 text-ink no-underline">
          <LogoMark size={42} />
          <span className="font-display text-xl font-bold tracking-[-0.02em]">TeamPulse</span>
        </Link>
        <nav aria-label="Main" className="hidden flex-wrap gap-1 text-[15px] font-medium md:flex">
          {nav.map(([href, label]) => (
            <a key={href} href={href} className="rounded-xl px-4 py-2.5 text-body no-underline transition-colors hover:bg-white hover:text-ink">{label}</a>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <Link href="/signin" className="flex h-11 items-center rounded-xl px-4 text-[15px] font-semibold text-ink no-underline hover:bg-white">Sign in</Link>
          <Link href="/signup" className="flex h-11 items-center gap-2 rounded-xl bg-ink px-[18px] text-[15px] font-bold text-white no-underline transition hover:bg-ink-2">
            Get started <Arrow />
          </Link>
        </div>
      </header>

      {/* Hero */}
      <section aria-label="Introduction" className="tp-grid-bg flex flex-col items-center gap-14 rounded-[32px] bg-panel px-4 pt-16 pb-12 md:px-6 md:pt-[88px] md:pb-16">
        <div className="flex max-w-[980px] flex-col items-center gap-6 text-center">
          <span className="inline-flex items-center gap-2.5 rounded-full border border-line-2 bg-white py-1.5 pr-4 pl-1.5 text-[13px] font-semibold">
            <span className="rounded-full bg-ink px-[9px] py-[3px] text-[11px] font-bold tracking-[0.04em] text-lime">NEW</span>
            Critical path and what-if simulation, in your browser
          </span>
          <h1 className="m-0 font-display text-[48px] leading-[0.95] font-bold tracking-[-0.045em] sm:text-[64px] lg:text-[96px]">
            See the deadline{" "}
            <span className="inline-block -rotate-[1.5deg] rounded-[18px] bg-lime px-3.5">before</span> it slips.
          </h1>
          <p className="m-0 max-w-[660px] text-lg leading-[1.55] text-muted md:text-xl">
            TeamPulse maps how your tasks depend on each other, finds the critical path, and shows exactly what a delay does to your launch date.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link href="/signup" className="group flex h-[58px] items-center gap-3 rounded-[18px] bg-ink pr-2.5 pl-[26px] text-[17px] font-bold text-white no-underline transition hover:-translate-y-0.5 hover:bg-ink-2">
              Start planning free
              <span className="flex h-[38px] w-[38px] items-center justify-center rounded-xl bg-lime transition-transform group-hover:translate-x-0.5"><Arrow className="text-ink" /></span>
            </Link>
            <a href="#simulator" className="flex h-[58px] items-center gap-2.5 rounded-[18px] border border-line-3 bg-white px-[26px] text-[17px] font-semibold text-ink no-underline transition hover:-translate-y-0.5 hover:shadow-md">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M10 8.5v7l6-3.5z" /></svg>
              Try the demo project
            </a>
          </div>
          <span className="text-[13px] text-subtle">Free to start · No credit card · Runs in any browser</span>
        </div>

        <div className="w-full max-w-[1280px] overflow-hidden rounded-[28px] border border-line-2 bg-white text-left shadow-[0_40px_80px_-24px_rgba(19,20,58,.28)]">
          <div className="flex items-center gap-2 border-b border-line bg-panel-2 px-[18px] py-3">
            <span className="h-3 w-3 rounded-full bg-[#FF6159]" />
            <span className="h-3 w-3 rounded-full bg-[#FFBD2E]" />
            <span className="h-3 w-3 rounded-full bg-[#28C941]" />
            <span className="ml-3.5 rounded-lg border border-line bg-white px-3 py-1 text-xs text-subtle">Mobile App Launch › Simulator</span>
          </div>
          <LandingTimeline />
        </div>
      </section>

      {/* Highlights */}
      <section aria-label="Highlights" className="rounded-[28px] bg-white px-6 py-8">
        <dl className={cx(inner, "m-0 grid grid-cols-2 gap-6 lg:grid-cols-4")}>
          {highlights.map((h, i) => (
            <div key={h.label} className={cx("flex flex-col gap-1", i > 0 && "lg:border-l lg:border-line lg:pl-7")}>
              <dt className="order-2 text-sm text-muted">{h.label}</dt>
              <dd className="order-1 m-0 font-display text-3xl font-bold tracking-[-0.03em] md:text-4xl">{h.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* Features */}
      <section id="features" aria-labelledby="features-title" className={cx(section, "scroll-mt-24 bg-panel")}>
        <div className={cx(inner, "flex flex-col gap-12")}>
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div className="flex max-w-[680px] flex-col gap-4">
              <span className={cx(pill, "bg-violet-soft text-link")}>Features</span>
              <h2 id="features-title" className={h2}>Everything between the task list and the launch date.</h2>
            </div>
            <p className="m-0 max-w-[400px] text-[17px] leading-relaxed text-muted">
              No spreadsheets of dates to keep in sync. You give TeamPulse tasks, durations and order. It works out the rest.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
            <article className="flex min-h-[340px] flex-wrap gap-8 overflow-hidden rounded-[28px] bg-ink p-9 text-white md:col-span-2">
              <div className="flex flex-[1_1_260px] flex-col gap-3.5">
                <span className={cx(iconBox, "bg-lime text-ink")}><SimulatorIcon size={24} /></span>
                <h3 className="mt-2 mb-0 font-display text-[30px] font-bold tracking-[-0.03em]">What-if simulator</h3>
                <p className="m-0 text-base leading-relaxed text-on-ink">Drag a delay onto any task. Watch dependent work shift and the launch date update instantly, before anyone commits to anything.</p>
              </div>
              <div aria-hidden="true" className="flex flex-[1_1_260px] flex-col gap-3 self-center rounded-[20px] border border-white/10 bg-ink-2 p-5">
                <div className="flex justify-between text-xs text-on-ink"><span>Backend build</span><span className="font-bold text-lime">+4 days</span></div>
                <div className="relative h-2.5 rounded-full bg-white/10">
                  <span className="absolute left-0 h-full w-[62%] rounded-full bg-lime" />
                  <span className="absolute -top-[5px] left-[calc(62%-9px)] h-5 w-5 rounded-full bg-white shadow-[0_0_0_4px_#C6F06255]" />
                </div>
                <div className="mt-2 grid grid-cols-2 gap-2.5">
                  <div className="rounded-xl bg-white/5 p-3"><div className="text-[11px] text-on-ink">Launch</div><div className="text-[15px] font-bold">Wed, Mar 3</div></div>
                  <div className="rounded-xl bg-white/5 p-3"><div className="text-[11px] text-on-ink">Absorbed</div><div className="text-[15px] font-bold">2 of 4 days</div></div>
                </div>
              </div>
            </article>

            <FeatureCard icon={<TimelineIcon size={24} />} iconCls="bg-crit-soft text-crit-ink" title="Critical path, calculated">
              <p className="m-0 text-[15px] leading-relaxed text-muted">Earliest and latest dates for every task, its slack, and the chain of work that sets your finish date.</p>
            </FeatureCard>

            <FeatureCard icon={<PlanIcon size={24} />} iconCls="bg-violet-soft text-[#5B3FC4]" title="Dependency mapping">
              <p className="m-0 text-[15px] leading-relaxed text-muted">Link what waits on what. Loops are caught the moment you draw them, with a plain explanation of the cycle.</p>
            </FeatureCard>

            <FeatureCard icon={<WarningIcon size={24} />} iconCls="bg-warn-soft text-warn-ink" title="Explainable risk scores">
              <p className="m-0 text-[15px] leading-relaxed text-muted">A 0–100 score from slack, how much depends on the task, and how uncertain its estimate is — with the main reason listed.</p>
              <div aria-hidden="true" className="mt-1.5 flex flex-col gap-2 text-xs">
                {[["Integration", "86%", "bg-crit", 86], ["Frontend", "41%", "bg-[#F5B83D]", 41]].map(([name, w, bg, score]) => (
                  <div key={name} className="flex items-center gap-2.5">
                    <span className="w-[92px] text-body">{name}</span>
                    <span className="h-1.5 flex-1 rounded-full bg-panel"><span className={cx("block h-full rounded-full", bg as string)} style={{ width: w as string }} /></span>
                    <b>{score}</b>
                  </div>
                ))}
              </div>
            </FeatureCard>

            <FeatureCard icon={<ScenariosIcon size={24} />} iconCls="bg-[#E3E8FF] text-[#3446B8]" title="Scenario comparison">
              <p className="m-0 text-[15px] leading-relaxed text-muted">Save what-ifs and line them up: finish dates, absorbed delay, and which tasks become critical.</p>
            </FeatureCard>

            <article className="flex flex-col gap-3.5 rounded-[28px] bg-lime p-8 transition duration-300 hover:-translate-y-1 md:col-span-2">
              <span className={cx(iconBox, "bg-ink text-lime")}><CalendarIcon size={24} /></span>
              <h3 className="mt-2 mb-0 text-[21px] font-bold">Working-day timeline</h3>
              <p className="m-0 max-w-[520px] text-[15px] leading-relaxed text-[#2A3A08]">A Gantt view that skips weekends, shows slack as visible buffer, and highlights the critical chain.</p>
            </article>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how" aria-labelledby="how-title" className={cx(section, "tp-dots scroll-mt-24 bg-ink text-white")}>
        <div className={cx(inner, "flex flex-col gap-12")}>
          <div className="flex max-w-[720px] flex-col gap-4">
            <span className={cx(pill, "bg-white/10 text-lime")}>How it works</span>
            <h2 id="how-title" className={h2}>Three inputs. One honest date.</h2>
          </div>
          <ol className="m-0 grid list-none grid-cols-1 gap-4 p-0 md:grid-cols-3">
            <Step n="01" title="List your tasks" body="Name each piece of work and estimate it in working days. Mark how sure you are.">
              <div className="flex flex-col gap-1.5">
                <div className="flex justify-between rounded-[10px] bg-white/5 px-3 py-[9px]"><span>API design</span><span className="text-on-ink">4 days · sure</span></div>
                <div className="flex justify-between rounded-[10px] bg-white/5 px-3 py-[9px]"><span>Backend build</span><span className="text-on-ink">16 days · rough</span></div>
              </div>
            </Step>
            <Step n="02" title="Connect the order" body="Say which tasks must finish before others can start. TeamPulse lays them out level by level.">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-[10px] bg-white/5 px-3 py-[9px]">API design</span>
                <Arrow />
                <span className="rounded-[10px] bg-white/5 px-3 py-[9px]">Backend</span>
                <Arrow />
                <span className="rounded-[10px] bg-white/5 px-3 py-[9px]">Integration</span>
              </div>
            </Step>
            <Step n="03" title="Test the future" body="Read the critical path and risks, then simulate delays before they happen.">
              <div className="flex items-center justify-between rounded-[10px] bg-lime px-3 py-[9px] font-bold text-ink"><span>Launch</span><span>Wed, Mar 3 (+2d)</span></div>
            </Step>
          </ol>
        </div>
      </section>

      {/* Simulator idea */}
      <section id="simulator" aria-labelledby="sim-title" className={cx(section, "scroll-mt-24 bg-panel")}>
        <div className={cx(inner, "flex flex-wrap items-center gap-14")}>
          <div className="flex flex-[1_1_380px] flex-col gap-5">
            <span className={cx(pill, "bg-lime-soft text-lime-ink")}>The idea behind it</span>
            <h2 id="sim-title" className={h2}>Not every delay is a problem.</h2>
            <p className="m-0 max-w-[500px] text-[17px] leading-relaxed text-muted">
              Tasks off the critical path have slack: time they can slip without touching the deadline. TeamPulse tells you which delays to worry about and which ones your plan already absorbs.
            </p>
            <Link href="/signup" className="mt-1.5 flex h-[52px] items-center gap-2.5 self-start rounded-[14px] bg-ink px-[22px] font-bold text-white no-underline transition hover:-translate-y-0.5 hover:bg-ink-2">
              Open the simulator <Arrow />
            </Link>
          </div>
          <div className="grid flex-[1_1_560px] grid-cols-1 gap-3.5 sm:grid-cols-2">
            {examples.map((e) => (
              <div key={e.title} className="flex flex-col gap-2.5 rounded-[22px] border border-line bg-white p-6 transition hover:-translate-y-1 hover:shadow-[0_20px_40px_-16px_rgba(19,20,58,.18)]">
                <span className={cx("self-start rounded-lg px-2.5 py-1 text-xs font-bold", e.tagCls)}>{e.tag}</span>
                <span className="text-lg font-bold">{e.title}</span>
                <span className="text-sm leading-normal text-muted">{e.body}</span>
                <span className="mt-1.5 text-[11px] font-bold tracking-[0.06em] text-subtle uppercase">Impact on launch · {e.impact}</span>
                <span className="h-1.5 rounded-full bg-panel"><span className={cx("block h-full rounded-full", e.bar)} style={{ width: e.fill }} /></span>
              </div>
            ))}
            <div className="flex flex-col justify-center gap-2.5 rounded-[22px] bg-ink p-6 text-white">
              <span className="font-display text-[46px] leading-none font-bold tracking-[-0.04em] text-lime">Instant</span>
              <span className="text-sm leading-normal text-on-ink">Every change recalculates the whole plan while you drag.</span>
            </div>
          </div>
        </div>
      </section>

      {/* Reviews */}
      <section id="reviews" aria-labelledby="reviews-title" className={cx(section, "scroll-mt-24 bg-white")}>
        <div className={cx(inner, "flex flex-col gap-12")}>
          <div className="flex max-w-[720px] flex-col gap-4">
            <span className={cx(pill, "bg-lime-soft text-lime-ink")}>Reviews</span>
            <h2 id="reviews-title" className={h2}>What people say about it.</h2>
          </div>
          <Reviews />
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" aria-labelledby="faq-title" className={cx(section, "scroll-mt-24 bg-panel")}>
        <div className={cx(inner, "flex flex-wrap gap-14")}>
          <div className="flex flex-[1_1_300px] flex-col gap-4">
            <span className={cx(pill, "bg-violet-soft text-link")}>FAQ</span>
            <h2 id="faq-title" className={h2}>Questions, answered.</h2>
            <p className="m-0 max-w-[340px] text-[15px] leading-relaxed text-muted">Still curious? Open the demo project — every number in it explains where it came from.</p>
          </div>
          <div className="flex flex-[2_1_560px] flex-col gap-3">
            {faqs.map((f, i) => (
              <details key={f.q} open={i === 0} className="group rounded-[20px] border border-line bg-white px-6 py-[22px] open:border-line-2">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[17px] font-bold [&::-webkit-details-marker]:hidden">
                  {f.q}
                  <span aria-hidden="true" className="flex h-8 w-8 flex-none items-center justify-center rounded-full bg-panel text-xl transition group-open:rotate-45 group-open:bg-lime">+</span>
                </summary>
                <p className="mt-3 mr-12 mb-0 text-[15px] leading-relaxed text-muted">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section aria-label="Get started" className="tp-grid-bg flex flex-col items-center gap-6 rounded-[32px] bg-lime px-6 py-20 text-center md:py-[104px]">
        <h2 className="m-0 max-w-[900px] font-display text-[44px] leading-[0.98] font-bold tracking-[-0.045em] md:text-[80px]">Your next deadline, without the guesswork.</h2>
        <p className="m-0 text-lg text-[#2A3A08]">Start with the demo project and see your critical path in under a minute.</p>
        <div className="flex flex-wrap justify-center gap-3">
          <Link href="/signup" className="flex h-[58px] items-center gap-2.5 rounded-[18px] bg-ink px-7 text-[17px] font-bold text-white no-underline transition hover:-translate-y-0.5 hover:bg-ink-2">
            Create free account <Arrow />
          </Link>
          <Link href="/signin" className="flex h-[58px] items-center rounded-[18px] border-[1.5px] border-ink px-7 text-[17px] font-semibold text-ink no-underline transition hover:bg-white/40">Sign in</Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="rounded-[28px] bg-white px-6 py-8">
        <div className={cx(inner, "flex flex-wrap items-center justify-between gap-6 text-sm text-muted")}>
          <div className="flex flex-col gap-1.5">
            <span className="font-display text-lg font-bold text-ink">TeamPulse</span>
            <span>Project dependency and risk simulator</span>
          </div>
          <nav aria-label="Footer" className="flex flex-wrap gap-6 font-medium">
            {nav.map(([href, label]) => (
              <a key={href} href={href} className="text-muted no-underline hover:text-ink">{label}</a>
            ))}
          </nav>
          <span>© TeamPulse</span>
        </div>
      </footer>
    </div>
  );
}

function Step({ n, title, body, children }: { n: string; title: string; body: string; children: ReactNode }) {
  return (
    <li className="flex flex-col gap-3.5 rounded-[28px] border border-white/10 bg-ink-2 p-8 transition hover:border-lime/40">
      <span className="font-display text-[64px] leading-none font-bold tracking-[-0.04em] text-lime">{n}</span>
      <h3 className="mt-2 mb-0 text-[21px] font-bold">{title}</h3>
      <p className="m-0 text-[15px] leading-relaxed text-on-ink">{body}</p>
      <div aria-hidden="true" className="mt-auto pt-2 text-xs">{children}</div>
    </li>
  );
}
