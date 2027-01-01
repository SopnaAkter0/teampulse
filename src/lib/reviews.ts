import { z } from "zod";

/** Shared by the server and the browser: no database or server-only imports here. */

export const REVIEW_BODY_MIN = 10;
export const REVIEW_BODY_MAX = 500;
/** How many of the newest reviews the landing page receives. */
export const REVIEW_LIST_LIMIT = 30;
/** New reviews accepted from one network address per hour. */
export const REVIEW_HOURLY_LIMIT = 5;

export const reviewSchema = z.object({
  rating: z.coerce.number("Pick a star rating").int().min(1, "Pick a star rating").max(5),
  body: z
    .string("Write your review")
    .trim()
    // Forms submit line breaks as CRLF, but the browser's maxLength counts each as one character.
    .transform((v) => v.replace(/\r\n/g, "\n"))
    .pipe(
      z
        .string()
        .min(REVIEW_BODY_MIN, `Write at least ${REVIEW_BODY_MIN} characters`)
        .max(REVIEW_BODY_MAX, `Use at most ${REVIEW_BODY_MAX} characters`),
    ),
});

export const guestNameSchema = z.string("Enter your name").trim().min(1, "Enter your name").max(80);

export interface PublicReview {
  id: string;
  name: string;
  rating: number;
  body: string;
  /** Written by someone signed in to a TeamPulse account. */
  member: boolean;
  createdAt: string;
}

export interface ReviewFeed {
  reviews: PublicReview[];
  count: number;
  average: number | null;
  /** The signed-in visitor, with their own review if they wrote one. */
  viewer: { name: string; review: PublicReview | null } | null;
}

const UNITS = [
  ["year", 31_536_000],
  ["month", 2_592_000],
  ["week", 604_800],
  ["day", 86_400],
  ["hour", 3_600],
  ["minute", 60],
] as const;

export function timeAgo(iso: string, now: number): string {
  const seconds = Math.floor((now - Date.parse(iso)) / 1000);
  for (const [unit, size] of UNITS) {
    const n = Math.floor(seconds / size);
    if (n >= 1) return `${n} ${unit}${n === 1 ? "" : "s"} ago`;
  }
  return "Just now";
}
