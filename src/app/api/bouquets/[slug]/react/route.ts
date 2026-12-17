import { NextRequest, NextResponse } from "next/server";
import { and, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { bouquetReactions, bouquets } from "@/db/schema";
import {
  CREATOR_COOKIE_NAME,
  generateCreatorToken,
  getExistingCreatorTokenHash,
} from "@/lib/auth-cookie";
import {
  DATABASE_UNAVAILABLE_MESSAGE,
  ensureBouquetDatabase,
} from "@/server/bouquets-store";

type RouteContext = { params: Promise<{ slug: string }> };

export async function POST(req: NextRequest, context: RouteContext) {
  try {
    const { slug } = await context.params;
    if (!/^[a-zA-Z0-9_-]{3,80}$/.test(slug)) {
      return NextResponse.json({ error: "Invalid bouquet link." }, { status: 400 });
    }

    if (!(await ensureBouquetDatabase())) {
      return NextResponse.json(
        { error: DATABASE_UNAVAILABLE_MESSAGE },
        { status: 503 }
      );
    }

    const [bouquet] = await db
      .select()
      .from(bouquets)
      .where(eq(bouquets.slug, slug))
      .limit(1);

    if (!bouquet) {
      return NextResponse.json({ error: "Bouquet not found." }, { status: 404 });
    }

    let tokenHash = await getExistingCreatorTokenHash();
    let newRawToken: string | null = null;
    if (!tokenHash) {
      const generated = generateCreatorToken();
      tokenHash = generated.hash;
      newRawToken = generated.raw;
    }

    const [existingReaction] = await db
      .select()
      .from(bouquetReactions)
      .where(
        and(
          eq(bouquetReactions.bouquetId, bouquet.id),
          eq(bouquetReactions.visitorTokenHash, tokenHash)
        )
      )
      .limit(1);

    let hasHearted = false;
    let heartCount = bouquet.heartCount;

    if (existingReaction) {
      await db
        .delete(bouquetReactions)
        .where(eq(bouquetReactions.id, existingReaction.id));
      const [updated] = await db
        .update(bouquets)
        .set({
          heartCount: sql`GREATEST(0, ${bouquets.heartCount} - 1)`,
        })
        .where(eq(bouquets.id, bouquet.id))
        .returning({ heartCount: bouquets.heartCount });
      heartCount = updated?.heartCount ?? Math.max(0, bouquet.heartCount - 1);
      hasHearted = false;
    } else {
      await db.insert(bouquetReactions).values({
        bouquetId: bouquet.id,
        visitorTokenHash: tokenHash,
        emoji: "heart",
      });
      const [updated] = await db
        .update(bouquets)
        .set({
          heartCount: sql`${bouquets.heartCount} + 1`,
        })
        .where(eq(bouquets.id, bouquet.id))
        .returning({ heartCount: bouquets.heartCount });
      heartCount = updated?.heartCount ?? bouquet.heartCount + 1;
      hasHearted = true;
    }

    const res = NextResponse.json({ hasHearted, heartCount });
    if (newRawToken) {
      const isHttps =
        req.headers.get("x-forwarded-proto") === "https" ||
        req.nextUrl.protocol === "https:";
      res.cookies.set(CREATOR_COOKIE_NAME, newRawToken, {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        secure: isHttps,
        maxAge: 60 * 60 * 24 * 365,
      });
    }
    return res;
  } catch (err) {
    console.error("POST /api/bouquets/[slug]/react error:", err);
    return NextResponse.json(
      { error: "Unable to record reaction." },
      { status: 500 }
    );
  }
}
