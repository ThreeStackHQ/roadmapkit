import { NextRequest } from "next/server";
import { z } from "zod";
import { getDb, roadmaps, roadmapItems, workspaces } from "@roadmapkit/db";
import { eq, and, asc } from "drizzle-orm";
import { getCurrentUser } from "@/lib/auth";
import { ok, err } from "@/lib/api";
import { canCreateItem } from "@/lib/tier";

async function getOwnedRoadmap(userId: string, roadmapId: string) {
  const db = getDb();
  const [ws] = await db
    .select()
    .from(workspaces)
    .where(eq(workspaces.ownerId, userId))
    .limit(1);
  if (!ws) return null;

  const [roadmap] = await db
    .select()
    .from(roadmaps)
    .where(and(eq(roadmaps.id, roadmapId), eq(roadmaps.workspaceId, ws.id)))
    .limit(1);

  return roadmap ? { roadmap, workspace: ws } : null;
}

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const user = await getCurrentUser();
  if (!user) return err("Unauthorized", 401);

  const owned = await getOwnedRoadmap(user.id, id);
  if (!owned) return err("Not found", 404);

  const db = getDb();
  const items = await db
    .select()
    .from(roadmapItems)
    .where(eq(roadmapItems.roadmapId, id))
    .orderBy(asc(roadmapItems.order));

  return ok(items);
}

const createItemSchema = z.object({
  title: z.string().min(1).max(200),
  description: z.string().max(1000).optional(),
  status: z.enum(["planned", "in-progress", "shipped"]).optional().default("planned"),
  eta: z.string().max(50).optional(),
  order: z.number().int().optional().default(0),
});

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const user = await getCurrentUser();
  if (!user) return err("Unauthorized", 401);

  const owned = await getOwnedRoadmap(user.id, id);
  if (!owned) return err("Not found", 404);

  const allowed = await canCreateItem(id, owned.workspace.id);
  if (!allowed)
    return err("Upgrade to Indie plan to add more items", 403);

  const body = await req.json().catch(() => null);
  const parsed = createItemSchema.safeParse(body);
  if (!parsed.success) return err(parsed.error.issues[0]?.message ?? "Invalid input", 400);

  const db = getDb();
  const [created] = await db
    .insert(roadmapItems)
    .values({
      roadmapId: id,
      title: parsed.data.title,
      description: parsed.data.description ?? null,
      status: parsed.data.status,
      eta: parsed.data.eta ?? null,
      order: parsed.data.order,
    })
    .returning();

  return ok(created, 201);
}
