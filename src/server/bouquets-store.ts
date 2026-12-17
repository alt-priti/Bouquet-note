import { and, desc, eq, ilike, or, sql } from "drizzle-orm";
import { db } from "@/db";
import { bouquetReactions, bouquets, type BouquetRow } from "@/db/schema";
import type { PublicBouquetDTO } from "@/lib/bouquet-types";
import { toPublicBouquetDTO } from "@/lib/bouquet-mapper";
import {
  CURATED_BOUQUETS,
  curatedToDTO,
  filterCuratedBouquets,
  type CuratedFilterOptions,
} from "@/lib/curated-bouquets";
import {
  ANIMATION_MODES,
  BACKDROP_PRESETS,
} from "@/lib/bouquet-types";

/**
 * Resilient data access for bouquets.
 *
 * 1. On first access it lazily bootstraps the schema (CREATE TABLE IF NOT
 *    EXISTS) and seeds the curated arrangements when the table is empty —
 *    so a fresh hosted Postgres (e.g. Vercel Postgres) works with zero
 *    manual migration steps.
 * 2. If no DATABASE_URL is configured or the database is unreachable, every
 *    read gracefully falls back to the curated in-memory arrangements so the
 *    site always renders. Writes return an availability error instead.
 */

let dbState: "unknown" | "ok" | "unavailable" = "unknown";
let ensurePromise: Promise<boolean> | null = null;
let lastFailureAt = 0;
const RETRY_AFTER_MS = 60_000;

async function runBootstrap(): Promise<boolean> {
  try {
    if (!process.env.DATABASE_URL) {
      dbState = "unavailable";
      lastFailureAt = Date.now();
      return false;
    }

    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS "bouquets" (
        "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
        "slug" text NOT NULL,
        "title" text NOT NULL DEFAULT 'Untitled Nocturne',
        "recipient_name" text NOT NULL,
        "sender_name" text NOT NULL DEFAULT '',
        "message" text NOT NULL,
        "card_theme" text NOT NULL DEFAULT 'obsidian',
        "wrapper_style" text NOT NULL DEFAULT 'organza',
        "backdrop_preset" text NOT NULL DEFAULT 'void',
        "animation_mode" text NOT NULL DEFAULT 'sway',
        "animation_intensity" text NOT NULL DEFAULT 'balanced',
        "atmosphere_json" jsonb NOT NULL DEFAULT '{"fog":true,"pollen":true,"grain":true,"halo":true}'::jsonb,
        "stems_json" jsonb NOT NULL,
        "is_public" boolean NOT NULL DEFAULT true,
        "is_featured" boolean NOT NULL DEFAULT false,
        "creator_token_hash" text,
        "view_count" integer NOT NULL DEFAULT 0,
        "heart_count" integer NOT NULL DEFAULT 0,
        "created_at" timestamp with time zone NOT NULL DEFAULT now(),
        "updated_at" timestamp with time zone NOT NULL DEFAULT now()
      )
    `);

    await db.execute(sql`
      CREATE UNIQUE INDEX IF NOT EXISTS "bouquets_slug_unique"
      ON "bouquets" ("slug")
    `);

    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS "bouquet_reactions" (
        "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
        "bouquet_id" uuid NOT NULL REFERENCES "bouquets"("id") ON DELETE CASCADE,
        "visitor_token_hash" text NOT NULL,
        "emoji" text NOT NULL DEFAULT 'heart',
        "created_at" timestamp with time zone NOT NULL DEFAULT now()
      )
    `);

    await db.execute(sql`
      CREATE UNIQUE INDEX IF NOT EXISTS "bouquet_reactions_bouquet_visitor_idx"
      ON "bouquet_reactions" ("bouquet_id", "visitor_token_hash")
    `);

    // Seed curated arrangements only when the table is completely empty.
    const countResult = await db.execute(
      sql`SELECT COUNT(*)::int AS count FROM "bouquets"`
    );
    const count = Number(
      (countResult.rows?.[0] as { count?: number } | undefined)?.count ?? 0
    );

    if (count === 0) {
      for (const spec of CURATED_BOUQUETS) {
        await db
          .insert(bouquets)
          .values({
            slug: spec.slug,
            title: spec.title,
            recipientName: spec.recipientName,
            senderName: spec.senderName,
            message: spec.message,
            cardTheme: spec.cardTheme,
            wrapperStyle: spec.wrapperStyle,
            backdropPreset: spec.backdropPreset,
            animationMode: spec.animationMode,
            animationIntensity: spec.animationIntensity,
            atmosphereJson: spec.atmosphere,
            stemsJson: spec.stems,
            isPublic: true,
            isFeatured: spec.isFeatured,
            creatorTokenHash: null,
            viewCount: spec.viewCount,
            heartCount: spec.heartCount,
          })
          .onConflictDoNothing({ target: bouquets.slug });
      }
    }

    dbState = "ok";
    ensurePromise = null;
    return true;
  } catch (err) {
    console.error("Bouquet database unavailable, using fallback data:", err);
    dbState = "unavailable";
    lastFailureAt = Date.now();
    ensurePromise = null;
    return false;
  }
}

export async function ensureBouquetDatabase(): Promise<boolean> {
  if (dbState === "ok") return true;
  if (dbState === "unavailable" && Date.now() - lastFailureAt < RETRY_AFTER_MS) {
    return false;
  }
  if (!ensurePromise) {
    ensurePromise = runBootstrap();
  }
  return ensurePromise;
}

export interface ListBouquetsOptions extends CuratedFilterOptions {
  viewerTokenHash?: string | null;
}

export interface ListBouquetsResult {
  bouquets: PublicBouquetDTO[];
  source: "database" | "fallback";
}

export async function listBouquetsSafe(
  options: ListBouquetsOptions
): Promise<ListBouquetsResult> {
  const {
    mode,
    backdrop,
    q,
    mine = false,
    featured = false,
    limit = 48,
    sort = "recent",
    viewerTokenHash = null,
  } = options;

  if (await ensureBouquetDatabase()) {
    try {
      const conditions = [];

      if (mine) {
        if (!viewerTokenHash) {
          return { bouquets: [], source: "database" };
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
      if (q && q.trim().length > 0) {
        const pattern = `%${q.trim()}%`;
        conditions.push(
          or(
            ilike(bouquets.title, pattern),
            ilike(bouquets.recipientName, pattern),
            ilike(bouquets.senderName, pattern),
            ilike(bouquets.message, pattern)
          )
        );
      }

      const orderBy =
        sort === "home"
          ? [desc(bouquets.isFeatured), desc(bouquets.heartCount)]
          : [desc(bouquets.isFeatured), desc(bouquets.createdAt)];

      const rows = await db
        .select()
        .from(bouquets)
        .where(conditions.length > 0 ? and(...conditions) : undefined)
        .orderBy(...orderBy)
        .limit(Math.min(Math.max(limit, 1), 100));

      return {
        bouquets: rows.map((row) =>
          toPublicBouquetDTO(row, { viewerTokenHash })
        ),
        source: "database",
      };
    } catch (err) {
      console.error("Bouquet list query failed, using fallback:", err);
    }
  }

  return {
    bouquets: filterCuratedBouquets({
      mode,
      backdrop,
      q,
      mine,
      featured,
      limit,
      sort,
    }),
    source: "fallback",
  };
}

export interface GetBouquetOptions {
  viewerTokenHash?: string | null;
  trackView?: boolean;
}

export interface GetBouquetResult {
  bouquet: PublicBouquetDTO;
  source: "database" | "fallback";
}

export async function getBouquetSafe(
  slug: string,
  options: GetBouquetOptions = {}
): Promise<GetBouquetResult | null> {
  const { viewerTokenHash = null, trackView = false } = options;

  if (await ensureBouquetDatabase()) {
    try {
      const [row] = await db
        .select()
        .from(bouquets)
        .where(eq(bouquets.slug, slug))
        .limit(1);

      if (row) {
        let finalRow: BouquetRow = row;
        if (trackView) {
          const [updated] = await db
            .update(bouquets)
            .set({ viewCount: sql`${bouquets.viewCount} + 1` })
            .where(eq(bouquets.id, row.id))
            .returning();
          if (updated) finalRow = updated;
        }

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

        return {
          bouquet: toPublicBouquetDTO(finalRow, {
            viewerTokenHash,
            hasHearted,
          }),
          source: "database",
        };
      }
    } catch (err) {
      console.error("Bouquet fetch failed, trying fallback:", err);
    }
  }

  const curated = CURATED_BOUQUETS.find((spec) => spec.slug === slug);
  if (!curated) return null;

  return {
    bouquet: curatedToDTO(curated),
    source: "fallback",
  };
}

export const DATABASE_UNAVAILABLE_MESSAGE =
  "The bouquets database is not configured yet. Add a DATABASE_URL environment variable (e.g. Vercel Postgres or Neon) — tables and curated arrangements are then created automatically.";
