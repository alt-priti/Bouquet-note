import { NextRequest, NextResponse } from "next/server";
import { and, desc, eq, ilike, or, sql } from "drizzle-orm";
import { nanoid } from "nanoid";
import { db } from "@/db";
import { bouquets } from "@/db/schema";
import {
  ANIMATION_MODES,
  BACKDROP_PRESETS,
  CreateBouquetSchema,
} from "@/lib/bouquet-types";
import { FLOWER_MAP } from "@/lib/flowers";
import {
  CREATOR_COOKIE_NAME,
  generateCreatorToken,
  getExistingCreatorTokenHash,
} from "@/lib/auth-cookie";
import { toPublicBouquetDTO } from "@/lib/bouquet-mapper";

export async function GET(req: NextRequest) {
  try {
    const searchParams = req.nextUrl.searchParams;
    const mode = searchParams.get("mode");
    const backdrop = searchParams.get("backdrop");
    const q = searchParams.get("q")?.trim();
    const mine = searchParams.get("mine") === "true";
    const featured = searchParams.get("featured") === "true";
    const limitParam = Number(searchParams.get("limit") ?? "48");
    const limit = Number.isFinite(limitParam)
      ? Math.min(Math.max(limitParam, 1), 100)
      : 48;

    const viewerTokenHash = await getExistingCreatorTokenHash();

    const conditions = [];

    if (mine) {
      if (!viewerTokenHash) {
        return NextResponse.json({ bouquets: [] });
      }
      conditions.push(eq(bouquets.creatorTokenHash, viewerTokenHash));
    } else {
      conditions.push(eq(bouquets.isPublic, true));
    }

    if (featured) {
      conditions.push(eq(bouquets.isFeatured, true));
    }

    if (mode && (ANIMATION_MODES as readonly string[]).includes(mode)) {
      conditions.push(eq(bouquets.animationMode, mode));
    }

    if (
      backdrop &&
      (BACKDROP_PRESETS as readonly string[]).includes(backdrop)
    ) {
      conditions.push(eq(bouquets.backdropPreset, backdrop));
    }

    if (q && q.length > 0) {
      const pattern = `%${q}%`;
      conditions.push(
        or(
          ilike(bouquets.title, pattern),
          ilike(bouquets.recipientName, pattern),
          ilike(bouquets.senderName, pattern),
          ilike(bouquets.message, pattern)
        )
      );
    }

    const rows = await db
      .select()
      .from(bouquets)
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .orderBy(desc(bouquets.isFeatured), desc(bouquets.createdAt))
      .limit(limit);

    return NextResponse.json({
      bouquets: rows.map((row) =>
        toPublicBouquetDTO(row, { viewerTokenHash })
      ),
    });
  } catch (err) {
    console.error("GET /api/bouquets error:", err);
    return NextResponse.json(
      { error: "Unable to load bouquets." },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const rawBody = await req.json().catch(() => null);
    if (!rawBody || typeof rawBody !== "object") {
      return NextResponse.json(
        { error: "Invalid request payload." },
        { status: 400 }
      );
    }

    const parsed = CreateBouquetSchema.safeParse(rawBody);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Validation failed.",
          issues: parsed.error.issues.map((i) => ({
            path: i.path.join("."),
            message: i.message,
          })),
        },
        { status: 400 }
      );
    }

    const data = parsed.data;

    // Validate every stem references a known botanical catalog specimen
    const sanitizedStems = data.stems.filter((s) =>
      Boolean(FLOWER_MAP[s.flowerId])
    );
    if (sanitizedStems.length === 0) {
      return NextResponse.json(
        { error: "Bouquet must contain at least one valid flower stem." },
        { status: 400 }
      );
    }

    let creatorTokenHash = await getExistingCreatorTokenHash();
    let newRawToken: string | null = null;
    if (!creatorTokenHash) {
      const generated = generateCreatorToken();
      creatorTokenHash = generated.hash;
      newRawToken = generated.raw;
    }

    const safeRecipient = data.recipientName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 18);
    const shortId = nanoid(7).toLowerCase().replace(/[^a-z0-9]/g, "x");
    const slug = safeRecipient ? `${safeRecipient}-${shortId}` : `nct-${shortId}`;

    const computedTitle =
      data.title && data.title.trim().length > 0
        ? data.title.trim()
        : `Nocturne for ${data.recipientName}`;

    const [created] = await db
      .insert(bouquets)
      .values({
        slug,
        title: computedTitle,
        recipientName: data.recipientName,
        senderName: data.senderName || "",
        message: data.message,
        cardTheme: data.cardTheme,
        wrapperStyle: data.wrapperStyle,
        backdropPreset: data.backdropPreset,
        animationMode: data.animationMode,
        animationIntensity: data.animationIntensity,
        atmosphereJson: data.atmosphere,
        stemsJson: sanitizedStems,
        isPublic: data.isPublic,
        isFeatured: false,
        creatorTokenHash,
        viewCount: 0,
        heartCount: 0,
      })
      .returning();

    // Ensure stats don't glitch
    void sql;

    const response = NextResponse.json(
      {
        bouquet: toPublicBouquetDTO(created, {
          viewerTokenHash: creatorTokenHash,
        }),
        sharePath: `/b/${created.slug}`,
      },
      { status: 201 }
    );

    if (newRawToken) {
      const isHttps =
        req.headers.get("x-forwarded-proto") === "https" ||
        req.nextUrl.protocol === "https:";
      response.cookies.set(CREATOR_COOKIE_NAME, newRawToken, {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        secure: isHttps,
        maxAge: 60 * 60 * 24 * 365,
      });
    }

    return response;
  } catch (err) {
    console.error("POST /api/bouquets error:", err);
    return NextResponse.json(
      { error: "Unable to create bouquet." },
      { status: 500 }
    );
  }
}
