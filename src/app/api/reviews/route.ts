import { connection } from "next/server";
import { getReviewFeed } from "@/lib/review-feed";

/** Polled by the landing page to keep its review list live. */
export async function GET() {
  await connection();
  try {
    return Response.json(await getReviewFeed(), { headers: { "Cache-Control": "private, no-store" } });
  } catch (error) {
    console.error("Could not load reviews", error);
    return Response.json({ error: "Reviews are unavailable right now." }, { status: 503 });
  }
}
