import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import { getDb, subscriptions } from "@roadmapkit/db";
import { eq } from "drizzle-orm";
import { getStripe } from "@/lib/stripe";

export async function POST(req: NextRequest) {
  const body = await req.text();
  const sig = req.headers.get("stripe-signature");

  if (!sig) {
    return NextResponse.json({ error: "Missing signature" }, { status: 400 });
  }

  let event: Stripe.Event;
  try {
    event = getStripe().webhooks.constructEvent(
      body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET!
    );
  } catch {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  const db = getDb();

  switch (event.type) {
    case "checkout.session.completed": {
      const session = event.data.object as Stripe.Checkout.Session;
      if (session.mode !== "subscription") break;

      const workspaceId = session.metadata?.workspaceId;
      if (!workspaceId) break;

      const subscription = await getStripe().subscriptions.retrieve(
        session.subscription as string
      );
      const priceId = subscription.items.data[0]?.price.id ?? "";
      const plan = priceId === process.env.STRIPE_PRICE_PRO ? "pro" : "indie";

      await db
        .insert(subscriptions)
        .values({
          workspaceId,
          stripeCustomerId: session.customer as string,
          stripeSubscriptionId: subscription.id,
          stripePriceId: priceId,
          plan: plan as "indie" | "pro",
          status: subscription.status,
        })
        .onConflictDoUpdate({
          target: subscriptions.workspaceId,
          set: {
            stripeCustomerId: session.customer as string,
            stripeSubscriptionId: subscription.id,
            stripePriceId: priceId,
            plan: plan as "indie" | "pro",
            status: subscription.status,
            updatedAt: new Date(),
          },
        });
      break;
    }

    case "customer.subscription.updated":
    case "customer.subscription.created": {
      const subscription = event.data.object as Stripe.Subscription;
      const priceId = subscription.items.data[0]?.price.id ?? "";
      const plan = priceId === process.env.STRIPE_PRICE_PRO ? "pro" : "indie";

      const [existing] = await db
        .select()
        .from(subscriptions)
        .where(eq(subscriptions.stripeSubscriptionId, subscription.id))
        .limit(1);

      if (existing) {
        await db
          .update(subscriptions)
          .set({
            plan: plan as "indie" | "pro",
            status: subscription.status,
            stripePriceId: priceId,
            updatedAt: new Date(),
          })
          .where(eq(subscriptions.stripeSubscriptionId, subscription.id));
      }
      break;
    }

    case "customer.subscription.deleted": {
      const subscription = event.data.object as Stripe.Subscription;
      await db
        .update(subscriptions)
        .set({ status: "canceled", plan: "free", updatedAt: new Date() })
        .where(eq(subscriptions.stripeSubscriptionId, subscription.id));
      break;
    }
  }

  return NextResponse.json({ received: true });
}
