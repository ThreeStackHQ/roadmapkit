import { NextRequest } from "next/server";
import { z } from "zod";
import { getDb, roadmaps, workspaces, roadmapItems } from "@roadmapkit/db";
import { eq, and } from "drizzle-orm";
import { getCurrentUser } from "@/lib/auth";
import { ok, err } from "@/lib/api";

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

  return roadmap ?? null;
}

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const user = await getCurrentUser();
  if (!user) return err("Unauthorized", 401);

  const roadmap = await getOwnedRoadmap(user.id, id);
  if (!roadmap) return err("Not found", 404);

  return ok(roadmap);
}

const updateSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  slug: z.string().min(1).max(60).regex(/^[a-z0-9-]+$/).optional(),
  description: z.string().max(500).nullable().optional(),
  isPublic: z.boolean().optional(),
});

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const user = await getCurrentUser();
  if (!user) return err("Unauthorized", 401);

  const roadmap = await getOwnedRoadmap(user.id, id);
  if (!roadmap) return err("Not found", 404);

  const body = await req.json().catch(() => null);
  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) return err(parsed.error.issues[0]?.message ?? "Invalid input", 400);

  const db = getDb();
  const [updated] = await db
    .update(roadmaps)
    .set({ ...parsed.data, updatedAt: new Date() })
    .where(eq(roadmaps.id, id))
    .returning();

  return ok(updated);
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const user = await getCurrentUser();
  if (!user) return err("Unauthorized", 401);

  const roadmap = await getOwnedRoadmap(user.id, id);
  if (!roadmap) return err("Not found", 404);

  const db = getDb();
  // cascade deletes items/votes/subscribers
  await db.delete(roadmaps).where(eq(roadmaps.id, id));

  return ok({ deleted: true });
}
