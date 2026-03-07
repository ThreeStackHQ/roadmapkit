import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getDb, votes, roadmapItems } from "@roadmapkit/db";
import { eq, and } from "drizzle-orm";
import { nanoid } from "nanoid";
import { rateLimit, getClientIp, ok, err } from "@/lib/api";
import { sendVoteVerification } from "@/lib/email";

const voteSchema = z.object({
  itemId: z.string().uuid(),
  email: z.string().email(),
});

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  if (!rateLimit(`vote:${ip}`, 5)) {
    return err("Rate limit exceeded. Try again in a minute.", 429);
  }

  const body = await req.json().catch(() => null);
  const parsed = voteSchema.safeParse(body);
  if (!parsed.success) return err(parsed.error.issues[0]?.message ?? "Invalid input", 400);

  const { itemId, email } = parsed.data;
  const db = getDb();

  // Verify item exists
  const [item] = await db
    .select()
    .from(roadmapItems)
    .where(eq(roadmapItems.id, itemId))
    .limit(1);
  if (!item) return err("Item not found", 404);

  // Idempotent: check if vote already exists
  const [existing] = await db
    .select()
    .from(votes)
    .where(and(eq(votes.itemId, itemId), eq(votes.email, email)))
    .limit(1);

  if (existing) {
    // Already voted — return success (idempotent)
    return ok({ message: "Vote already registered. Check your email to verify." });
  }

  const token = nanoid(32);
  await db.insert(votes).values({ itemId, email, token });

  const verifyUrl = `${process.env.NEXTAUTH_URL}/api/vote/verify?token=${token}`;

  setImmediate(async () => {
    try {
      await sendVoteVerification(email, item.title, verifyUrl);
    } catch (e) {
      console.error("Vote email failed:", e);
    }
  });

  return ok({ message: "Check your email to confirm your vote." }, 201);
}
