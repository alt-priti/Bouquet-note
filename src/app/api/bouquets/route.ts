import { NextRequest, NextResponse } from "next/server";
import { nanoid } from "nanoid";
import { db } from "@/db";
import { bouquets } from "@/db/schema";
import { CreateBouquetSchema } from "@/lib/bouquet-types";
import { FLOWER_MAP } from "@/lib/flowers";
import {
  CREATOR_COOKIE_NAME,
  generateCreatorToken,
  getExistingCreatorTokenHash,
} from "@/lib/auth-cookie";
import { toPublicBouquetDTO } from "@/lib/bouquet-mapper";
import {
  DATABASE_UNAVAILABLE_MESSAGE,
  ensureBouquetDatabase,
  listBouquetsSafe,
} from "@/server/bouquets-store";

export async function GET(req: NextRequest) {
  try {
    const searchParams = req.nextUrl.searchParams;
    const limitParam = Number(searchParams.get("limit") ?? "48");
    const limit = Number.isFinite(limitParam)
      ? Math.min(Math.max(limitParam, 1), 100)
      : 48;

    const viewerTokenHash = await getExistingCreatorTokenHash();

    const result = await listBouquetsSafe({
      mode: searchParams.get("mode"),
      backdrop: searchParams.get("backdrop"),
      q: searchParams.get("q"),
      mine: searchParams.get("mine") === "true",
      featured: searchParams.get("featured") === "true",
      sort: searchParams.get("sort") === "home" ? "home" : "recent",
      limit,
      viewerTokenHash,
    });

    return NextResponse.json(result);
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

    if (!(await ensureBouquetDatabase())) {
      return NextResponse.json(
        { error: DATABASE_UNAVAILABLE_MESSAGE },
        { status: 503 }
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
