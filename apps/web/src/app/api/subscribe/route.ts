import { NextRequest } from "next/server";
import { z } from "zod";
import { getDb, subscribers, roadmaps } from "@roadmapkit/db";
import { eq, and } from "drizzle-orm";
import { nanoid } from "nanoid";
import { rateLimit, getClientIp, ok, err } from "@/lib/api";
import { sendSubscribeVerification } from "@/lib/email";

const subscribeSchema = z.object({
  roadmapId: z.string().uuid(),
  email: z.string().email(),
});

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  if (!rateLimit(`subscribe:${ip}`, 5)) {
    return err("Rate limit exceeded. Try again in a minute.", 429);
  }

  const body = await req.json().catch(() => null);
  const parsed = subscribeSchema.safeParse(body);
  if (!parsed.success) return err(parsed.error.issues[0]?.message ?? "Invalid input", 400);

  const { roadmapId, email } = parsed.data;
  const db = getDb();

  const [roadmap] = await db
    .select()
    .from(roadmaps)
    .where(eq(roadmaps.id, roadmapId))
    .limit(1);
  if (!roadmap) return err("Roadmap not found", 404);

  // Idempotent
  const [existing] = await db
    .select()
    .from(subscribers)
    .where(and(eq(subscribers.roadmapId, roadmapId), eq(subscribers.email, email)))
    .limit(1);

  if (existing) {
    return ok({ message: "Already subscribed. Check your email to verify." });
  }

  const token = nanoid(32);
  await db.insert(subscribers).values({ roadmapId, email, token });

  const verifyUrl = `${process.env.NEXTAUTH_URL}/api/subscribe/verify?token=${token}`;

  setImmediate(async () => {
    try {
      await sendSubscribeVerification(email, roadmap.name, verifyUrl);
    } catch (e) {
      console.error("Subscribe email failed:", e);
    }
  });

  return ok({ message: "Check your email to confirm your subscription." }, 201);
}
