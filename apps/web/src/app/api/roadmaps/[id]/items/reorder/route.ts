import { NextRequest } from "next/server";
import { z } from "zod";
import { getDb, roadmaps, roadmapItems, workspaces } from "@roadmapkit/db";
import { eq, and, inArray } from "drizzle-orm";
import { getCurrentUser } from "@/lib/auth";
import { ok, err } from "@/lib/api";

const reorderSchema = z.object({
  items: z.array(z.object({ id: z.string().uuid(), order: z.number().int() })).min(1),
});

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const user = await getCurrentUser();
  if (!user) return err("Unauthorized", 401);

  const db = getDb();
  const [ws] = await db
    .select()
    .from(workspaces)
    .where(eq(workspaces.ownerId, user.id))
    .limit(1);
  if (!ws) return err("Workspace not found", 404);

  const [roadmap] = await db
    .select()
    .from(roadmaps)
    .where(and(eq(roadmaps.id, id), eq(roadmaps.workspaceId, ws.id)))
    .limit(1);
  if (!roadmap) return err("Not found", 404);

  const body = await req.json().catch(() => null);
  const parsed = reorderSchema.safeParse(body);
  if (!parsed.success) return err(parsed.error.issues[0]?.message ?? "Invalid input", 400);

  // Verify all items belong to this roadmap
  const itemIds = parsed.data.items.map((i) => i.id);
  const existing = await db
    .select({ id: roadmapItems.id })
    .from(roadmapItems)
    .where(and(eq(roadmapItems.roadmapId, id), inArray(roadmapItems.id, itemIds)));

  if (existing.length !== itemIds.length)
    return err("Some items not found in this roadmap", 400);

  // Bulk update in a transaction
  await db.transaction(async (tx) => {
    for (const { id: itemId, order } of parsed.data.items) {
      await tx
        .update(roadmapItems)
        .set({ order })
        .where(eq(roadmapItems.id, itemId));
    }
  });

  return ok({ reordered: true });
}
