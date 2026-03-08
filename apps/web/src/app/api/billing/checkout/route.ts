import { NextRequest } from "next/server";
import { z } from "zod";
import { getDb, subscriptions, workspaces } from "@roadmapkit/db";
import { eq } from "drizzle-orm";
import { getCurrentUser } from "@/lib/auth";
import { getStripe } from "@/lib/stripe";
import { ok, err } from "@/lib/api";

function getAllowedPriceIds(): string[] {
  return [
    process.env.STRIPE_PRICE_INDIE,
    process.env.STRIPE_PRICE_PRO,
  ].filter(Boolean) as string[];
}

const checkoutSchema = z.object({
  priceId: z.string().min(1),
});

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return err("Unauthorized", 401);

  const body = await req.json().catch(() => null);
  const parsed = checkoutSchema.safeParse(body);
  if (!parsed.success) return err("Invalid priceId", 400);

  // SEC: Only allow known Stripe price IDs to prevent plan manipulation
  const allowedPriceIds = getAllowedPriceIds();
  if (allowedPriceIds.length > 0 && !allowedPriceIds.includes(parsed.data.priceId)) {
    return err("Invalid plan selected", 400);
  }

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

  const stripe = getStripe();
  const baseUrl = process.env.NEXTAUTH_URL ?? "http://localhost:3000";

  const session = await stripe.checkout.sessions.create({
    mode: "subscription",
    payment_method_types: ["card"],
    line_items: [{ price: parsed.data.priceId, quantity: 1 }],
    customer: sub?.stripeCustomerId ?? undefined,
    customer_email: sub?.stripeCustomerId ? undefined : user.email,
    metadata: { workspaceId: ws.id, userId: user.id },
    success_url: `${baseUrl}/dashboard?upgraded=1`,
    cancel_url: `${baseUrl}/dashboard/billing?canceled=1`,
  });

  return ok({ url: session.url });
}
