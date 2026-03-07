import { getDb, subscriptions, roadmaps, roadmapItems } from "@roadmapkit/db";
import { eq, count } from "drizzle-orm";

export type Plan = "free" | "indie" | "pro";

export const PLAN_LIMITS = {
  free: { roadmaps: 1, items: 10 },
  indie: { roadmaps: Infinity, items: Infinity },
  pro: { roadmaps: Infinity, items: Infinity },
} as const;

export async function getWorkspacePlan(workspaceId: string): Promise<Plan> {
  const db = getDb();
  const sub = await db
    .select({ plan: subscriptions.plan, status: subscriptions.status })
    .from(subscriptions)
    .where(eq(subscriptions.workspaceId, workspaceId))
    .limit(1);

  if (
    sub.length === 0 ||
    sub[0].status === "canceled" ||
    sub[0].status === "unpaid"
  ) {
    return "free";
  }

  return (sub[0].plan as Plan) ?? "free";
}

export async function canCreateRoadmap(workspaceId: string): Promise<boolean> {
  const plan = await getWorkspacePlan(workspaceId);
  if (PLAN_LIMITS[plan].roadmaps === Infinity) return true;

  const db = getDb();
  const [result] = await db
    .select({ count: count() })
    .from(roadmaps)
    .where(eq(roadmaps.workspaceId, workspaceId));

  return result.count < PLAN_LIMITS[plan].roadmaps;
}

export async function canCreateItem(roadmapId: string, workspaceId: string): Promise<boolean> {
  const plan = await getWorkspacePlan(workspaceId);
  if (PLAN_LIMITS[plan].items === Infinity) return true;

  const db = getDb();
  const [result] = await db
    .select({ count: count() })
    .from(roadmapItems)
    .where(eq(roadmapItems.roadmapId, roadmapId));

  return result.count < PLAN_LIMITS[plan].items;
}

export async function hasApiAccess(workspaceId: string): Promise<boolean> {
  const plan = await getWorkspacePlan(workspaceId);
  return plan === "pro";
}
