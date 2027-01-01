"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, useTransition, type FormEvent } from "react";
import { deleteMyReview, submitReview, type ReviewState } from "@/app/actions/reviews";
import { btn, cx, field, FormError } from "@/components/ui";
import { REVIEW_BODY_MAX, REVIEW_BODY_MIN, timeAgo, type PublicReview, type ReviewFeed } from "@/lib/reviews";

const POLL_MS = 5000;
const FIRST_SHOWN = 6;
const STARS = [1, 2, 3, 4, 5];

function Star({ on, size = 18 }: { on: boolean; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" className={on ? "fill-[#F5B83D]" : "fill-line-2"}>
      <path d="m12 2.5 2.9 6.1 6.6.9-4.8 4.6 1.2 6.6L12 17.5l-5.9 3.2 1.2-6.6L2.5 9.5l6.6-.9z" />
    </svg>
  );
}

function Stars({ rating, size }: { rating: number; size?: number }) {
  return (
    <span role="img" aria-label={`${rating} out of 5 stars`} className="flex gap-0.5">
      {STARS.map((n) => <Star key={n} on={n <= Math.round(rating)} size={size} />)}
    </span>
  );
}

function StarPicker({ value, onChange }: { value: number; onChange: (n: number) => void }) {
  const [hover, setHover] = useState(0);
  return (
    <fieldset className="m-0 border-0 p-0">
      <legend className="mb-1.5 text-[13px] font-semibold">Your rating</legend>
      <div className="flex" onMouseLeave={() => setHover(0)}>
        {STARS.map((n) => (
          <label
            key={n}
            onMouseEnter={() => setHover(n)}
            className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-link"
          >
            <input type="radio" name="rating" value={n} required checked={value === n} onChange={() => onChange(n)} className="sr-only" />
            <span className="sr-only">{n === 1 ? "1 star" : `${n} stars`}</span>
            <Star on={n <= (hover || value)} size={30} />
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function ReviewForm({ viewer, onChanged }: { viewer: ReviewFeed["viewer"]; onChanged: () => Promise<void> }) {
  const own = viewer?.review;
  const [rating, setRating] = useState(own?.rating ?? 0);
  const [body, setBody] = useState(own?.body ?? "");
  const [result, setResult] = useState<ReviewState>();
  const [pending, startTransition] = useTransition();

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    startTransition(async () => {
      const next = await submitReview(data).catch((): ReviewState => ({ ok: false, error: "We couldn't reach the server. Please try again." }));
      setResult(next);
      if (!next?.ok) return;
      if (!viewer) {
        form.reset();
        setRating(0);
        setBody("");
      }
      await onChanged();
    });
  }

  function onDelete() {
    if (!window.confirm("Delete your review? This can't be undone.")) return;
    startTransition(async () => {
      const next = await deleteMyReview().catch((): ReviewState => ({ ok: false, error: "We couldn't reach the server. Please try again." }));
      setResult(next);
      if (!next?.ok) return;
      setRating(0);
      setBody("");
      await onChanged();
    });
  }

  return (
    <form onSubmit={onSubmit} aria-label="Write a review" className="flex flex-col gap-[18px] rounded-[28px] border border-line bg-panel p-6 md:p-8">
      <h3 className="m-0 font-display text-2xl font-bold tracking-[-0.02em]">{own ? "Edit your review" : "Write a review"}</h3>
      <StarPicker value={rating} onChange={setRating} />
      {viewer ? (
        <p className="m-0 text-sm text-muted">Posting publicly as <b className="text-ink">{viewer.name}</b></p>
      ) : (
        <label className={field.label}>
          Your name
          <input name="name" required maxLength={80} autoComplete="name" placeholder="Sam Rivera" className={field.input} />
        </label>
      )}
      <label className={field.label}>
        Your review
        <textarea
          name="body"
          required
          minLength={REVIEW_BODY_MIN}
          maxLength={REVIEW_BODY_MAX}
          rows={4}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="What worked for you? What could be better?"
          className={cx(field.input, "h-auto resize-y py-3 leading-relaxed")}
        />
        <span className="self-end text-xs font-normal text-muted">{body.length}/{REVIEW_BODY_MAX}</span>
      </label>
      <div aria-hidden="true" className="hidden">
        <label>Website <input name="website" tabIndex={-1} autoComplete="off" /></label>
      </div>
      <FormError message={result?.ok === false ? result.error : undefined} />
      {result?.ok && (
        <p role="status" className="m-0 rounded-[14px] bg-lime-soft px-3.5 py-2.5 text-[13px] font-medium text-lime-deep">{result.message}</p>
      )}
      <div className="flex flex-wrap gap-2.5">
        <button type="submit" disabled={pending} className={cx(btn.dark, "h-[52px] flex-1 text-base")}>
          {pending ? "Saving…" : own ? "Update review" : "Post review"}
        </button>
        {own && (
          <button type="button" onClick={onDelete} disabled={pending} className={cx(btn.outline, "h-[52px]")}>Delete</button>
        )}
      </div>
      {!viewer && (
        <p className="m-0 text-[13px] leading-relaxed text-muted">
          No account needed. Your name and review are public.{" "}
          <Link href="/signin" className="font-semibold text-link hover:text-link-hover">Sign in</Link> first if you want to edit it later.
        </p>
      )}
    </form>
  );
}

function ReviewCard({ review, now }: { review: PublicReview; now: number }) {
  return (
    <li className="flex flex-col gap-3.5 rounded-[22px] border border-line bg-white p-6">
      <Stars rating={review.rating} />
      <p className="m-0 text-[15px] leading-relaxed wrap-anywhere whitespace-pre-line text-body">{review.body}</p>
      <div className="mt-auto flex items-center gap-3 pt-1">
        <span aria-hidden="true" className="flex h-10 w-10 flex-none items-center justify-center rounded-xl bg-violet-soft font-bold text-link">
          {Array.from(review.name)[0]?.toUpperCase()}
        </span>
        <div className="flex min-w-0 flex-col">
          <span className="text-sm font-bold wrap-anywhere">{review.name}</span>
          <span className="text-xs text-muted">{review.member ? "TeamPulse user" : "Guest"} · {timeAgo(review.createdAt, now)}</span>
        </div>
      </div>
    </li>
  );
}

export function Reviews() {
  const root = useRef<HTMLDivElement>(null);
  const latest = useRef(0);
  const [feed, setFeed] = useState<{ data: ReviewFeed; at: number }>();
  const [failed, setFailed] = useState(false);
  const [showAll, setShowAll] = useState(false);

  const load = useCallback(async () => {
    const request = ++latest.current;
    try {
      const res = await fetch("/api/reviews", { cache: "no-store" });
      if (!res.ok) throw new Error(`Reviews returned ${res.status}`);
      const data = (await res.json()) as ReviewFeed;
      // A slower, older response must not replace a newer one.
      if (request !== latest.current) return;
      setFeed({ data, at: Date.now() });
      setFailed(false);
    } catch {
      if (request === latest.current) setFailed(true);
    }
  }, []);

  // Poll only while the section is on screen in a visible tab, so idle pages cost nothing.
  useEffect(() => {
    let onScreen = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let run = 0;

    const sync = () => {
      clearTimeout(timer);
      const current = ++run;
      if (!onScreen || document.hidden) return;
      const tick = async () => {
        await load();
        if (current === run) timer = setTimeout(tick, POLL_MS);
      };
      void tick();
    };
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting === onScreen) return;
        onScreen = entry.isIntersecting;
        sync();
      },
      { rootMargin: "300px" },
    );
    if (root.current) observer.observe(root.current);
    document.addEventListener("visibilitychange", sync);
    return () => {
      run++;
      clearTimeout(timer);
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, [load]);

  const data = feed?.data;
  const shown = data ? (showAll ? data.reviews : data.reviews.slice(0, FIRST_SHOWN)) : [];

  return (
    <div ref={root} className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[400px_minmax(0,1fr)]">
      {data ? (
        <ReviewForm key={data.viewer?.name ?? "guest"} viewer={data.viewer} onChanged={load} />
      ) : (
        <div className="min-h-[460px] rounded-[28px] border border-line bg-panel" aria-hidden="true" />
      )}

      <div className="flex min-w-0 flex-col gap-5">
        {data && data.average !== null && (
          <div className="flex flex-wrap items-center gap-4">
            <span className="font-display text-5xl font-bold tracking-[-0.04em]">{data.average.toFixed(1)}</span>
            <div className="flex flex-col gap-1">
              <Stars rating={data.average} size={20} />
              <span className="text-sm text-muted">{data.count === 1 ? "1 review" : `${data.count} reviews`}</span>
            </div>
          </div>
        )}

        {failed && (
          <p role="status" className="m-0 text-sm text-muted">
            {data ? "Live updates paused. Trying again…" : "Reviews are unavailable right now. Trying again…"}
          </p>
        )}
        {!data && !failed && <p className="m-0 text-sm text-muted">Loading reviews…</p>}

        {data && data.reviews.length === 0 && (
          <div className="flex flex-col items-center gap-2 rounded-[24px] border border-dashed border-line-3 px-6 py-14 text-center">
            <span className="font-display text-xl font-bold tracking-[-0.02em]">No reviews yet</span>
            <span className="text-sm text-muted">Be the first to share what you think.</span>
          </div>
        )}

        {feed && shown.length > 0 && (
          <ul className="m-0 grid list-none grid-cols-1 gap-3.5 p-0 md:grid-cols-2">
            {shown.map((r) => <ReviewCard key={r.id} review={r} now={feed.at} />)}
          </ul>
        )}

        {data && data.reviews.length > FIRST_SHOWN && (
          <button type="button" onClick={() => setShowAll((v) => !v)} className={cx(btn.outline, "self-start")}>
            {showAll ? "Show fewer" : data.count > data.reviews.length ? `Show latest ${data.reviews.length}` : `Show all ${data.count}`}
          </button>
        )}
      </div>
    </div>
  );
}
