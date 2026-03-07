import { NextRequest } from "next/server";
import { z } from "zod";
import { getDb, subscribers } from "@roadmapkit/db";
import { eq } from "drizzle-orm";
import { ok, err } from "@/lib/api";

const schema = z.object({ token: z.string().min(1) });

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return err("Invalid token", 400);

  const db = getDb();
  const [sub] = await db
    .select()
    .from(subscribers)
    .where(eq(subscribers.token, parsed.data.token))
    .limit(1);

  if (!sub) return err("Subscription not found", 404);

  await db.delete(subscribers).where(eq(subscribers.token, parsed.data.token));

  return ok({ unsubscribed: true });
}
