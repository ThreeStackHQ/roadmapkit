import { NextRequest } from "next/server";
import { z } from "zod";
import { getDb, roadmaps, workspaces } from "@roadmapkit/db";
import { eq, desc } from "drizzle-orm";
import { getCurrentUser } from "@/lib/auth";
import { ok, err } from "@/lib/api";
import { canCreateRoadmap } from "@/lib/tier";

async function getWorkspaceForUser(userId: string) {
  const db = getDb();
  const [ws] = await db
    .select()
    .from(workspaces)
    .where(eq(workspaces.ownerId, userId))
    .limit(1);
  return ws ?? null;
}

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return err("Unauthorized", 401);

  const ws = await getWorkspaceForUser(user.id);
  if (!ws) return err("Workspace not found", 404);

  const db = getDb();
  const items = await db
    .select()
    .from(roadmaps)
    .where(eq(roadmaps.workspaceId, ws.id))
    .orderBy(desc(roadmaps.createdAt));

  return ok(items);
}

const createSchema = z.object({
  name: z.string().min(1).max(100),
  slug: z.string().min(1).max(60).regex(/^[a-z0-9-]+$/),
  description: z.string().max(500).optional(),
  isPublic: z.boolean().optional().default(false),
});

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return err("Unauthorized", 401);

  const ws = await getWorkspaceForUser(user.id);
  if (!ws) return err("Workspace not found", 404);

  const allowed = await canCreateRoadmap(ws.id);
  if (!allowed)
    return err("Upgrade to Indie plan to create more roadmaps", 403);

  const body = await req.json().catch(() => null);
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) return err(parsed.error.issues[0]?.message ?? "Invalid input", 400);

  const db = getDb();
  const [created] = await db
    .insert(roadmaps)
    .values({
      workspaceId: ws.id,
      name: parsed.data.name,
      slug: parsed.data.slug,
      description: parsed.data.description ?? null,
      isPublic: parsed.data.isPublic,
    })
    .returning();

  return ok(created, 201);
}
