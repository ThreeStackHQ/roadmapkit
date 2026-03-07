import { NextRequest, NextResponse } from "next/server";
import { getDb, roadmaps, roadmapItems, workspaces } from "@roadmapkit/db";
import { eq, asc } from "drizzle-orm";
import { rateLimit, getClientIp, err } from "@/lib/api";

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
  "Cache-Control": "s-maxage=60, stale-while-revalidate=300",
};

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS });
}

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const ip = getClientIp(req);

  if (!rateLimit(`embed:${ip}`, 100)) {
    return NextResponse.json({ error: "Rate limit exceeded" }, {
      status: 429,
      headers: CORS_HEADERS,
    });
  }

  const db = getDb();

  // Find roadmap by slug (join workspace to get workspace slug if needed)
  const [roadmap] = await db
    .select()
    .from(roadmaps)
    .where(eq(roadmaps.slug, slug))
    .limit(1);

  if (!roadmap || !roadmap.isPublic) {
    return NextResponse.json({ error: "Not found" }, {
      status: 404,
      headers: CORS_HEADERS,
    });
  }

  const items = await db
    .select()
    .from(roadmapItems)
    .where(eq(roadmapItems.roadmapId, roadmap.id))
    .orderBy(asc(roadmapItems.order));

  // Group by status
  const grouped = {
    planned: items.filter((i) => i.status === "planned"),
    "in-progress": items.filter((i) => i.status === "in-progress"),
    shipped: items.filter((i) => i.status === "shipped"),
  };

  return NextResponse.json(
    {
      id: roadmap.id,
      name: roadmap.name,
      slug: roadmap.slug,
      description: roadmap.description,
      items: grouped,
    },
    { headers: CORS_HEADERS }
  );
}
