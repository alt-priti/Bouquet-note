import { NextRequest, NextResponse } from "next/server";
import { and, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { bouquetReactions, bouquets } from "@/db/schema";
import { UpdateBouquetSchema } from "@/lib/bouquet-types";
import { FLOWER_MAP } from "@/lib/flowers";
import { getExistingCreatorTokenHash } from "@/lib/auth-cookie";
import { toPublicBouquetDTO } from "@/lib/bouquet-mapper";

type RouteContext = { params: Promise<{ slug: string }> };

function isValidSlug(slug: string): boolean {
  return /^[a-zA-Z0-9_-]{3,80}$/.test(slug);
}

export async function GET(req: NextRequest, context: RouteContext) {
  try {
    const { slug } = await context.params;
    if (!isValidSlug(slug)) {
      return NextResponse.json({ error: "Invalid bouquet link." }, { status: 400 });
    }

    const [row] = await db
      .select()
      .from(bouquets)
      .where(eq(bouquets.slug, slug))
      .limit(1);

    if (!row) {
      return NextResponse.json({ error: "Bouquet not found." }, { status: 404 });
    }

    const trackView = req.nextUrl.searchParams.get("view") === "1";
    let finalRow = row;
    if (trackView) {
      const [updated] = await db
        .update(bouquets)
        .set({ viewCount: sql`${bouquets.viewCount} + 1` })
        .where(eq(bouquets.id, row.id))
        .returning();
      if (updated) finalRow = updated;
    }

    const viewerTokenHash = await getExistingCreatorTokenHash();
    let hasHearted = false;
    if (viewerTokenHash) {
      const [reaction] = await db
        .select({ id: bouquetReactions.id })
        .from(bouquetReactions)
        .where(
          and(
            eq(bouquetReactions.bouquetId, finalRow.id),
            eq(bouquetReactions.visitorTokenHash, viewerTokenHash)
          )
        )
        .limit(1);
      hasHearted = Boolean(reaction);
    }

    return NextResponse.json({
      bouquet: toPublicBouquetDTO(finalRow, { viewerTokenHash, hasHearted }),
    });
  } catch (err) {
    console.error("GET /api/bouquets/[slug] error:", err);
    return NextResponse.json(
      { error: "Unable to fetch bouquet." },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest, context: RouteContext) {
  try {
    const { slug } = await context.params;
    if (!isValidSlug(slug)) {
      return NextResponse.json({ error: "Invalid bouquet link." }, { status: 400 });
    }

    const viewerTokenHash = await getExistingCreatorTokenHash();
    if (!viewerTokenHash) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const [existing] = await db
      .select()
      .from(bouquets)
      .where(eq(bouquets.slug, slug))
      .limit(1);

    if (!existing) {
      return NextResponse.json({ error: "Bouquet not found." }, { status: 404 });
    }

    if (existing.creatorTokenHash !== viewerTokenHash) {
      return NextResponse.json(
        { error: "Only the creator can modify this bouquet." },
        { status: 403 }
      );
    }

    const rawBody = await req.json().catch(() => null);
    const parsed = UpdateBouquetSchema.safeParse(rawBody);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid update payload.", issues: parsed.error.issues },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const patch: Partial<typeof bouquets.$inferInsert> = {
      updatedAt: new Date(),
    };
    if (d.title !== undefined) patch.title = d.title;
    if (d.recipientName !== undefined) patch.recipientName = d.recipientName;
    if (d.senderName !== undefined) patch.senderName = d.senderName;
    if (d.message !== undefined) patch.message = d.message;
    if (d.cardTheme !== undefined) patch.cardTheme = d.cardTheme;
    if (d.wrapperStyle !== undefined) patch.wrapperStyle = d.wrapperStyle;
    if (d.backdropPreset !== undefined) patch.backdropPreset = d.backdropPreset;
    if (d.animationMode !== undefined) patch.animationMode = d.animationMode;
    if (d.animationIntensity !== undefined)
      patch.animationIntensity = d.animationIntensity;
    if (d.atmosphere !== undefined) patch.atmosphereJson = d.atmosphere;
    if (d.isPublic !== undefined) patch.isPublic = d.isPublic;
    if (d.stems !== undefined) {
      const validStems = d.stems.filter((s) => Boolean(FLOWER_MAP[s.flowerId]));
      if (validStems.length === 0) {
        return NextResponse.json(
          { error: "At least one valid stem is required." },
          { status: 400 }
        );
      }
      patch.stemsJson = validStems;
    }

    const [updated] = await db
      .update(bouquets)
      .set(patch)
      .where(eq(bouquets.id, existing.id))
      .returning();

    return NextResponse.json({
      bouquet: toPublicBouquetDTO(updated, { viewerTokenHash }),
    });
  } catch (err) {
    console.error("PATCH /api/bouquets/[slug] error:", err);
    return NextResponse.json(
      { error: "Unable to update bouquet." },
      { status: 500 }
    );
  }
}

export async function DELETE(_req: NextRequest, context: RouteContext) {
  try {
    const { slug } = await context.params;
    if (!isValidSlug(slug)) {
      return NextResponse.json({ error: "Invalid bouquet link." }, { status: 400 });
    }

    const viewerTokenHash = await getExistingCreatorTokenHash();
    if (!viewerTokenHash) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const [existing] = await db
      .select()
      .from(bouquets)
      .where(eq(bouquets.slug, slug))
      .limit(1);

    if (!existing) {
      return NextResponse.json({ error: "Bouquet not found." }, { status: 404 });
    }

    if (existing.creatorTokenHash !== viewerTokenHash) {
      return NextResponse.json(
        { error: "Only the creator can delete this bouquet." },
        { status: 403 }
      );
    }

    await db.delete(bouquets).where(eq(bouquets.id, existing.id));

    return NextResponse.json({ deleted: true, slug });
  } catch (err) {
    console.error("DELETE /api/bouquets/[slug] error:", err);
    return NextResponse.json(
      { error: "Unable to delete bouquet." },
      { status: 500 }
    );
  }
}
