import { NextRequest } from "next/server";
import { getDb, subscriptions, workspaces } from "@roadmapkit/db";
import { eq } from "drizzle-orm";
import { getCurrentUser } from "@/lib/auth";
import { getStripe } from "@/lib/stripe";
import { ok, err } from "@/lib/api";

export async function POST(_req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return err("Unauthorized", 401);

  const db = getDb();
  const [ws] = await db
    .select()
    .from(workspaces)
    .where(eq(workspaces.ownerId, user.id))
    .limit(1);
  if (!ws) return err("Workspace not found", 404);

  const [sub] = await db
    .select()
    .from(subscriptions)
    .where(eq(subscriptions.workspaceId, ws.id))
    .limit(1);

  if (!sub?.stripeCustomerId) {
    return err("No active subscription found", 404);
  }

  const stripe = getStripe();
  const baseUrl = process.env.NEXTAUTH_URL ?? "http://localhost:3000";

  const session = await stripe.billingPortal.sessions.create({
    customer: sub.stripeCustomerId,
    return_url: `${baseUrl}/dashboard/billing`,
  });

  return ok({ url: session.url });
}
