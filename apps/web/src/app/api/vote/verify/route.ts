import { NextRequest, NextResponse } from "next/server";
import { getDb, votes, roadmapItems, roadmaps } from "@roadmapkit/db";
import { eq, sql } from "drizzle-orm";

export async function GET(req: NextRequest) {
  const token = req.nextUrl.searchParams.get("token");
  if (!token) {
    return NextResponse.json({ error: "Missing token" }, { status: 400 });
  }

  const db = getDb();
  const [vote] = await db
    .select()
    .from(votes)
    .where(eq(votes.token, token))
    .limit(1);

  if (!vote) {
    return NextResponse.json({ error: "Invalid or expired token" }, { status: 400 });
  }

  if (vote.verifiedAt) {
    // Already verified — redirect to roadmap
    const roadmapSlug = await getRoadmapSlug(db, vote.itemId);
    return NextResponse.redirect(
      new URL(`/r/${roadmapSlug}?voted=1`, req.nextUrl.origin)
    );
  }

  // Mark verified
  await db
    .update(votes)
    .set({ verifiedAt: new Date() })
    .where(eq(votes.token, token));

  // Increment vote count
  await db
    .update(roadmapItems)
    .set({ voteCount: sql`${roadmapItems.voteCount} + 1` })
    .where(eq(roadmapItems.id, vote.itemId));

  const roadmapSlug = await getRoadmapSlug(db, vote.itemId);
  return NextResponse.redirect(
    new URL(`/r/${roadmapSlug}?voted=1`, req.nextUrl.origin)
  );
}

async function getRoadmapSlug(
  db: ReturnType<typeof getDb>,
  itemId: string
): Promise<string> {
  const [item] = await db
    .select({ roadmapId: roadmapItems.roadmapId })
    .from(roadmapItems)
    .where(eq(roadmapItems.id, itemId))
    .limit(1);

  if (!item) return "";

  const [roadmap] = await db
    .select({ slug: roadmaps.slug })
    .from(roadmaps)
    .where(eq(roadmaps.id, item.roadmapId))
    .limit(1);

  return roadmap?.slug ?? "";
}
