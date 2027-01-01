"use server";

import { createHmac } from "node:crypto";
import { headers } from "next/headers";
import { getCurrentUser } from "@/lib/dal";
import { db } from "@/lib/db";
import { guestNameSchema, REVIEW_HOURLY_LIMIT, reviewSchema } from "@/lib/reviews";

export type ReviewState = { ok: true; message: string } | { ok: false; error: string } | undefined;

/** A keyed hash, so the limit works without storing anyone's IP address. */
async function addressHash() {
  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0].trim() || h.get("x-real-ip") || "unknown";
  return createHmac("sha256", process.env.SESSION_SECRET ?? "").update(`review:${ip}`).digest("hex");
}

/** Anyone can post. Signed-in users have one review, and posting again updates it. */
export async function submitReview(formData: FormData): Promise<ReviewState> {
  // Hidden field that people never see: only bots fill it in.
  if (formData.get("website")) return { ok: true, message: "Thanks for your review!" };

  const parsed = reviewSchema.safeParse({
    rating: formData.get("rating") ?? undefined,
    body: formData.get("body") ?? undefined,
  });
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0].message };

  try {
    const user = await getCurrentUser();
    if (user) {
      const existing = await db.review.findUnique({ where: { userId: user.id }, select: { id: true } });
      await db.review.upsert({
        where: { userId: user.id },
        create: { ...parsed.data, userId: user.id, name: user.name },
        update: { ...parsed.data, name: user.name },
      });
      return { ok: true, message: existing ? "Your review is updated." : "Thanks! Your review is live." };
    }

    const name = guestNameSchema.safeParse(formData.get("name") ?? undefined);
    if (!name.success) return { ok: false, error: name.error.issues[0].message };

    const ipHash = await addressHash();
    const recent = await db.review.count({
      where: { ipHash, createdAt: { gte: new Date(Date.now() - 60 * 60 * 1000) } },
    });
    if (recent >= REVIEW_HOURLY_LIMIT) {
      return { ok: false, error: "Too many reviews from your network. Please try again in an hour." };
    }
    await db.review.create({ data: { ...parsed.data, name: name.data, ipHash } });
    return { ok: true, message: "Thanks! Your review is live." };
  } catch (error) {
    console.error("Could not save review", error);
    return { ok: false, error: "We couldn't save your review. Please try again." };
  }
}

/** Signed-in users can take their own review down. */
export async function deleteMyReview(): Promise<ReviewState> {
  try {
    const user = await getCurrentUser();
    if (!user) return { ok: false, error: "Sign in to delete your review." };
    await db.review.deleteMany({ where: { userId: user.id } });
    return { ok: true, message: "Your review is deleted." };
  } catch (error) {
    console.error("Could not delete review", error);
    return { ok: false, error: "We couldn't delete your review. Please try again." };
  }
}
