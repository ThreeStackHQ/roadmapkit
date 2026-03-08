import { NextRequest } from "next/server";
import { z } from "zod";
import { getDb, roadmaps, roadmapItems, workspaces, votes, subscribers } from "@roadmapkit/db";
import { eq, and, isNotNull } from "drizzle-orm";
import { getCurrentUser } from "@/lib/auth";
import { ok, err } from "@/lib/api";
import { sendStatusChange } from "@/lib/email";

async function getOwnedItem(userId: string, roadmapId: string, itemId: string) {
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
  if (!roadmap) return null;

  const [item] = await db
    .select()
    .from(roadmapItems)
    .where(and(eq(roadmapItems.id, itemId), eq(roadmapItems.roadmapId, roadmapId)))
    .limit(1);

  return item ? { item, roadmap } : null;
}

const updateItemSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  description: z.string().max(1000).nullable().optional(),
  status: z.enum(["planned", "in-progress", "shipped"]).optional(),
  eta: z.string().max(50).nullable().optional(),
  order: z.number().int().optional(),
});

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string; itemId: string }> }
) {
  const { id, itemId } = await params;
  const user = await getCurrentUser();
  if (!user) return err("Unauthorized", 401);

  const owned = await getOwnedItem(user.id, id, itemId);
  if (!owned) return err("Not found", 404);

  const body = await req.json().catch(() => null);
  const parsed = updateItemSchema.safeParse(body);
  if (!parsed.success) return err(parsed.error.issues[0]?.message ?? "Invalid input", 400);

  const db = getDb();
  const [updated] = await db
    .update(roadmapItems)
    .set({ ...parsed.data, updatedAt: new Date() })
    .where(eq(roadmapItems.id, itemId))
    .returning();

  // Status change notification — max 1 per item per 24h
  // Uses DB lastDigestAt column (not in-memory map) for multi-instance safety
  if (
    parsed.data.status &&
    parsed.data.status !== owned.item.status
  ) {
    const lastDigestAt = owned.item.lastDigestAt;
    const now = new Date();
    const digestAllowed =
      !lastDigestAt ||
      now.getTime() - lastDigestAt.getTime() > 24 * 60 * 60 * 1000;

    if (digestAllowed) {
      // Persist lastDigestAt to DB immediately (before async work)
      await db
        .update(roadmapItems)
        .set({ lastDigestAt: now })
        .where(eq(roadmapItems.id, itemId));

      setImmediate(async () => {
        try {
          // Only notify verified voters
          const voterEmails = await db
            .select({ email: votes.email })
            .from(votes)
            .where(
              and(
                eq(votes.itemId, itemId),
                isNotNull(votes.verifiedAt)
              )
            );

          // Only notify verified subscribers
          const subscriberEmails = await db
            .select({ email: subscribers.email })
            .from(subscribers)
            .where(
              and(
                eq(subscribers.roadmapId, id),
                isNotNull(subscribers.verifiedAt)
              )
            );

          const allEmails = [
            ...new Set([
              ...voterEmails.filter((v) => v.email).map((v) => v.email),
              ...subscriberEmails.filter((s) => s.email).map((s) => s.email),
            ]),
          ];

          const roadmapUrl = `${process.env.NEXTAUTH_URL}/r/${owned.roadmap.slug}`;
          await sendStatusChange(
            allEmails,
            owned.item.title,
            owned.item.status,
            parsed.data.status!,
            roadmapUrl
          );
        } catch (e) {
          console.error("Status change email failed:", e);
        }
      });
    }
  }

  return ok(updated);
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string; itemId: string }> }
) {
  const { id, itemId } = await params;
  const user = await getCurrentUser();
  if (!user) return err("Unauthorized", 401);

  const owned = await getOwnedItem(user.id, id, itemId);
  if (!owned) return err("Not found", 404);

  const db = getDb();
  await db.delete(roadmapItems).where(eq(roadmapItems.id, itemId));

  return ok({ deleted: true });
}
