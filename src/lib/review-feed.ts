import type { Review } from "@prisma/client";
import { getCurrentUser } from "./dal";
import { db } from "./db";
import { REVIEW_LIST_LIMIT, type PublicReview, type ReviewFeed } from "./reviews";

/** Only the fields that are safe to show to everyone. */
function toPublic(r: Review): PublicReview {
  return {
    id: r.id,
    name: r.name,
    rating: r.rating,
    body: r.body,
    member: r.userId !== null,
    createdAt: r.createdAt.toISOString(),
  };
}

export async function getReviewFeed(): Promise<ReviewFeed> {
  const user = await getCurrentUser();
  const [rows, stats, own] = await Promise.all([
    db.review.findMany({ where: { hidden: false }, orderBy: { createdAt: "desc" }, take: REVIEW_LIST_LIMIT }),
    db.review.aggregate({ where: { hidden: false }, _count: true, _avg: { rating: true } }),
    user ? db.review.findUnique({ where: { userId: user.id } }) : null,
  ]);
  return {
    reviews: rows.map(toPublic),
    count: stats._count,
    average: stats._avg.rating,
    viewer: user && { name: user.name, review: own && toPublic(own) },
  };
}
