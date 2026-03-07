import { NextRequest, NextResponse } from "next/server";
import { getDb, subscribers, roadmaps } from "@roadmapkit/db";
import { eq } from "drizzle-orm";

export async function GET(req: NextRequest) {
  const token = req.nextUrl.searchParams.get("token");
  if (!token) {
    return NextResponse.json({ error: "Missing token" }, { status: 400 });
  }

  const db = getDb();
  const [sub] = await db
    .select()
    .from(subscribers)
    .where(eq(subscribers.token, token))
    .limit(1);

  if (!sub) {
    return NextResponse.json({ error: "Invalid or expired token" }, { status: 400 });
  }

  if (!sub.verifiedAt) {
    await db
      .update(subscribers)
      .set({ verifiedAt: new Date() })
      .where(eq(subscribers.token, token));
  }

  const [roadmap] = await db
    .select({ slug: roadmaps.slug })
    .from(roadmaps)
    .where(eq(roadmaps.id, sub.roadmapId))
    .limit(1);

  return NextResponse.redirect(
    new URL(`/r/${roadmap?.slug ?? ""}?subscribed=1`, req.nextUrl.origin)
  );
}
