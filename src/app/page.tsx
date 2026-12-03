import Link from "next/link";
import { ArrowRightIcon, CalendarIcon, PlanIcon, ScenariosIcon, SimulatorIcon, TimelineIcon, WarningIcon } from "@/components/icons";
import { cx, Logo } from "@/components/ui";

const features = [
  { icon: PlanIcon, tone: "bg-violet-soft text-[#5B3FC4]", title: "Dependency mapping", body: "Link what waits on what. Loops are caught the moment you draw them, with a plain explanation of the cycle." },
  { icon: TimelineIcon, tone: "bg-crit-soft text-crit-ink", title: "Critical path, calculated", body: "Earliest and latest dates for every task, its slack, and the chain of work that sets your finish date." },
  { icon: SimulatorIcon, tone: "bg-lime text-ink", title: "What-if simulator", body: "Drag a delay onto any task. Watch dependent work shift and the launch date update instantly.", dark: true },
  { icon: WarningIcon, tone: "bg-warn-soft text-warn-ink", title: "Explainable risk scores", body: "Each task gets a 0–100 score from its slack, how much work depends on it, and how uncertain its estimate is." },
  { icon: ScenariosIcon, tone: "bg-[#E3E8FF] text-[#3446B8]", title: "Scenario comparison", body: "Save what-ifs and line them up: finish dates, absorbed delay, and which tasks become critical." },
  { icon: CalendarIcon, tone: "bg-[#E4F6D2] text-lime-ink", title: "Working-day timeline", body: "A Gantt view that skips weekends, shows slack as visible buffer, and highlights the critical chain." },
];

const steps = [
  { n: "01", title: "List your tasks", body: "Name each piece of work and estimate it in working days. Mark how sure you are." },
  { n: "02", title: "Connect the order", body: "Say which tasks must finish before others can start. TeamPulse lays them out level by level." },
  { n: "03", title: "Test the future", body: "Read the critical path and risks, then simulate delays before they happen." },
];

const examples = [
  { tag: "Absorbed", cls: "bg-lime-soft text-lime-ink", title: "Release docs +8 days", body: "10 days of slack. The launch date doesn't move." },
  { tag: "Partly absorbed", cls: "bg-warn-soft text-warn-ink", title: "Backend build +4 days", body: "2 days of slack. The launch moves 2 days." },
  { tag: "Full impact", cls: "bg-crit-soft text-crit-ink", title: "Integration +3 days", body: "On the critical path. The launch moves 3 days." },
];

const faqs = [
  { q: "What is the critical path?", a: "The longest chain of dependent tasks in your project. Its total length is your project's duration, so any delay on it delays the finish date." },
  { q: "Does a simulation change my real plan?", a: "No. Delays in the simulator are temporary until you save them as a scenario, and scenarios never overwrite the baseline." },
  { q: "How is the risk score worked out?", a: "It combines three things: how little slack a task has, how many tasks depend on it, and the uncertainty you set for its estimate. Each score lists its main reason." },
  { q: "Which dependency types are supported?", a: "Finish-to-start: a task begins once the tasks before it are done. This covers most real project plans." },
];

const preview = [
  { name: "Requirements", left: 0, width: 12.5, crit: true },
  { name: "UX design", left: 12.5, width: 20, slack: 5 },
  { name: "API design", left: 12.5, width: 10, crit: true },
  { name: "Backend build", left: 22.5, width: 40, crit: true, focus: true },
  { name: "Frontend build", left: 32.5, width: 25, slack: 5 },
  { name: "Integration", left: 62.5, width: 15, crit: true, shift: 2 },
  { name: "QA testing", left: 77.5, width: 12.5, crit: true },
  { name: "Store launch", left: 90, width: 5, crit: true },
];

const h2 = "m-0 text-4xl leading-[1.05] font-extrabold tracking-[-0.035em] md:text-5xl";
const section = "rounded-[32px] px-6 py-14 md:px-14 md:py-16";

export default function LandingPage() {
  return (
    <div className="p-3 md:p-5">
      <div className="mx-auto flex max-w-[1360px] flex-col gap-5">
        <header className="flex flex-wrap items-center justify-between gap-4 rounded-[22px] bg-panel py-3.5 pr-[18px] pl-[22px]">
          <Logo />
          <nav aria-label="Main" className="flex flex-wrap gap-7 text-[15px] font-medium">
            {[["#features", "Features"], ["#how", "How it works"], ["#simulator", "Simulator"], ["#faq", "FAQ"]].map(([href, label]) => (
              <a key={href} href={href} className="text-body no-underline hover:text-ink">{label}</a>
            ))}
          </nav>
          <div className="flex items-center gap-2.5">
            <Link href="/signin" className="flex h-11 items-center px-4 text-[15px] font-semibold text-ink no-underline">Sign in</Link>
            <Link href="/signup" className="flex h-11 items-center rounded-xl bg-ink px-5 text-[15px] font-bold text-white no-underline hover:bg-ink-2">Get started</Link>
          </div>
        </header>

        <section aria-label="Introduction" className="flex flex-col items-center gap-12 rounded-[32px] bg-panel px-6 pt-16 pb-12 text-center md:px-14 md:pt-[72px] md:pb-14">
          <div className="flex max-w-[900px] flex-col items-center gap-[22px]">
            <span className="flex items-center gap-2 rounded-full border border-[#E2E3F2] bg-white px-3.5 py-[7px] text-[13px] font-semibold">
              <span className="h-2 w-2 rounded-full bg-[#7BC21E]" />
              Critical path and what-if simulation, in your browser
            </span>
            <h1 className="m-0 text-5xl leading-[0.98] font-extrabold tracking-[-0.045em] md:text-[80px]">See the deadline before it slips.</h1>
            <p className="m-0 max-w-[680px] text-lg leading-normal text-muted md:text-xl">
              TeamPulse maps how your tasks depend on each other, finds the critical path, and shows exactly what a delay does to your launch date.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <Link href="/signup" className="flex h-14 items-center gap-2.5 rounded-2xl bg-lime px-7 text-[17px] font-bold text-ink no-underline hover:brightness-95">
                Start planning free <ArrowRightIcon />
              </Link>
              <Link href="/signup" className="flex h-14 items-center rounded-2xl border border-line-3 bg-white px-7 text-[17px] font-semibold text-ink no-underline hover:bg-panel-2">
                Try the demo project
              </Link>
            </div>
          </div>

          <div className="flex w-full max-w-[1120px] flex-wrap gap-5 rounded-[28px] border border-line bg-white p-6 text-left shadow-[0_30px_60px_rgba(19,20,58,.10)]">
            <div className="flex min-w-0 flex-[999_1_560px] flex-col gap-3.5" aria-hidden="true">
              <div className="flex flex-wrap items-center justify-between gap-2.5">
                <span className="text-base font-bold">Mobile App Launch · simulated</span>
                <span className="rounded-lg bg-ink px-2.5 py-1 text-xs font-bold text-lime">Backend build +4d</span>
              </div>
              <div className="grid grid-cols-[130px_minmax(0,1fr)] items-center gap-x-4 gap-y-3 text-[13px]">
                {preview.map((b) => (
                  <div key={b.name} className="contents">
                    <span className={b.focus ? "font-bold" : ""}>{b.name}</span>
                    <div className="relative h-[18px]">
                      <span
                        className={cx("absolute h-[18px] rounded-md", b.crit ? "bg-crit" : "bg-violet", b.focus && "shadow-[0_0_0_2px_#fff,0_0_0_4px_#13143A]")}
                        style={{ left: `${b.left}%`, width: `${b.width}%` }}
                      />
                      {b.slack && <span className="absolute h-[18px] rounded-r-md bg-[#E3F5B0]" style={{ left: `${b.left + b.width}%`, width: `${b.slack}%` }} />}
                      {b.shift && <span className="absolute top-px text-xs font-bold text-crit-ink" style={{ left: `calc(${b.left + b.width}% + 6px)` }}>+{b.shift}d</span>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="flex flex-[1_1_260px] flex-col gap-3">
              <div className="flex flex-col gap-1 rounded-[18px] bg-crit-soft p-[18px] text-crit-deep">
                <span className="text-[13px]">Deadline impact</span>
                <span className="text-[32px] font-extrabold tracking-tight">+2 days</span>
                <span className="text-[13px]">Launch moves to Wed, Mar 3</span>
              </div>
              <div className="flex flex-col gap-1 rounded-[18px] bg-lime-soft p-[18px] text-lime-deep">
                <span className="text-[13px]">Absorbed by slack</span>
                <span className="text-[32px] font-extrabold tracking-tight">2 of 4 days</span>
              </div>
              <div className="flex flex-col gap-1 rounded-[18px] bg-panel p-[18px]">
                <span className="text-[13px] text-muted">Now critical</span>
                <span className="text-lg font-bold">API design, Backend build</span>
              </div>
            </div>
          </div>
        </section>

        <section id="features" aria-labelledby="features-title" className={cx(section, "flex flex-col gap-9 bg-panel")}>
          <div className="flex flex-wrap items-end justify-between gap-5">
            <div className="flex max-w-[640px] flex-col gap-3">
              <span className="text-sm font-bold text-link">Features</span>
              <h2 id="features-title" className={h2}>Everything between the task list and the launch date.</h2>
            </div>
            <p className="m-0 max-w-[420px] text-[17px] leading-normal text-muted">
              No spreadsheets of dates to keep in sync. You give TeamPulse tasks, durations and order. It works out the rest.
            </p>
          </div>
          <div className="grid grid-cols-[repeat(auto-fit,minmax(300px,1fr))] gap-[18px]">
            {features.map(({ icon: Icon, tone, title, body, dark }) => (
              <article key={title} className={cx("flex flex-col gap-3.5 rounded-3xl p-7", dark ? "bg-ink text-white" : "border border-line bg-white")}>
                <span className={cx("flex h-12 w-12 items-center justify-center rounded-[14px]", tone)}>
                  <Icon size={22} />
                </span>
                <h3 className="m-0 text-xl font-bold">{title}</h3>
                <p className={cx("m-0 text-[15px] leading-relaxed", dark ? "text-on-ink" : "text-muted")}>{body}</p>
              </article>
            ))}
          </div>
        </section>

        <section id="how" aria-labelledby="how-title" className={cx(section, "flex flex-col gap-10 bg-ink text-white")}>
          <div className="flex max-w-[720px] flex-col gap-3">
            <span className="text-sm font-bold text-lime">How it works</span>
            <h2 id="how-title" className={h2}>Three inputs. One honest date.</h2>
          </div>
          <ol className="m-0 grid list-none grid-cols-[repeat(auto-fit,minmax(260px,1fr))] gap-[18px] p-0">
            {steps.map((s) => (
              <li key={s.n} className="flex flex-col gap-3.5 rounded-3xl bg-ink-2 p-7">
                <span className="text-[56px] leading-none font-extrabold tracking-[-0.04em] text-lime">{s.n}</span>
                <h3 className="m-0 text-xl font-bold">{s.title}</h3>
                <p className="m-0 text-[15px] leading-relaxed text-on-ink">{s.body}</p>
              </li>
            ))}
          </ol>
        </section>

        <section id="simulator" aria-labelledby="sim-title" className={cx(section, "flex flex-wrap items-center gap-12 bg-panel")}>
          <div className="flex flex-[1_1_380px] flex-col gap-[18px]">
            <span className="text-sm font-bold text-link">The idea behind it</span>
            <h2 id="sim-title" className={h2}>Not every delay is a problem.</h2>
            <p className="m-0 text-[17px] leading-relaxed text-muted">
              Tasks off the critical path have slack: time they can slip without touching the deadline. TeamPulse tells you which delays to worry about and which ones your plan already absorbs.
            </p>
            <Link href="/signup" className="flex h-[52px] items-center self-start rounded-[14px] bg-ink px-6 text-base font-bold text-white no-underline hover:bg-ink-2">
              Open the simulator
            </Link>
          </div>
          <div className="grid flex-[1_1_480px] grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-3.5">
            {examples.map((e) => (
              <div key={e.title} className="flex flex-col gap-2.5 rounded-[22px] border border-line bg-white p-[22px]">
                <span className={cx("self-start rounded-lg px-2.5 py-1 text-xs font-bold", e.cls)}>{e.tag}</span>
                <span className="text-[17px] font-bold">{e.title}</span>
                <span className="text-sm leading-normal text-muted">{e.body}</span>
              </div>
            ))}
            <div className="flex flex-col justify-center gap-1.5 rounded-[22px] bg-lime p-[22px]">
              <span className="text-[40px] leading-none font-extrabold tracking-[-0.04em]">Instant</span>
              <span className="text-sm leading-normal text-[#2A3A08]">Every change recalculates the whole plan while you drag.</span>
            </div>
          </div>
        </section>

        <section id="faq" aria-labelledby="faq-title" className={cx(section, "flex flex-wrap gap-12 bg-panel")}>
          <div className="flex flex-[1_1_300px] flex-col gap-3">
            <span className="text-sm font-bold text-link">FAQ</span>
            <h2 id="faq-title" className={h2}>Questions, answered.</h2>
          </div>
          <div className="flex flex-[2_1_520px] flex-col gap-3">
            {faqs.map((f, i) => (
              <details key={f.q} open={i === 0} className="rounded-[18px] border border-line bg-white px-6 py-5">
                <summary className="cursor-pointer text-[17px] font-bold">{f.q}</summary>
                <p className="mt-3 mb-0 text-[15px] leading-relaxed text-muted">{f.a}</p>
              </details>
            ))}
          </div>
        </section>

        <section aria-label="Get started" className={cx(section, "flex flex-col items-center gap-[22px] bg-lime text-center")}>
          <h2 className="m-0 max-w-[820px] text-5xl leading-none font-extrabold tracking-[-0.04em] md:text-6xl">Your next deadline, without the guesswork.</h2>
          <p className="m-0 text-lg text-[#2A3A08]">Start with the demo project and see your critical path in under a minute.</p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link href="/signup" className="flex h-14 items-center rounded-2xl bg-ink px-7 text-[17px] font-bold text-white no-underline hover:bg-ink-2">Create free account</Link>
            <Link href="/signin" className="flex h-14 items-center rounded-2xl border-[1.5px] border-ink px-7 text-[17px] font-semibold text-ink no-underline">Sign in</Link>
          </div>
        </section>

        <footer className="flex flex-wrap items-center justify-between gap-4 px-5 pt-3 pb-5 text-sm text-muted">
          <span className="flex items-center gap-2.5">
            <span className="font-extrabold text-ink">TeamPulse</span>
            Project dependency and risk simulator
          </span>
          <nav aria-label="Footer" className="flex flex-wrap gap-5">
            <a href="#features" className="text-muted">Features</a>
            <a href="#faq" className="text-muted">FAQ</a>
          </nav>
        </footer>
      </div>
    </div>
  );
}
