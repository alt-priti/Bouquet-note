import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { bouquetReactions, bouquets } from "@/db/schema";
import { getExistingCreatorTokenHash } from "@/lib/auth-cookie";
import { toPublicBouquetDTO } from "@/lib/bouquet-mapper";
import { RecipientSanctuary } from "@/components/RecipientSanctuary";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  try {
    const [row] = await db
      .select({
        recipientName: bouquets.recipientName,
        title: bouquets.title,
        message: bouquets.message,
      })
      .from(bouquets)
      .where(eq(bouquets.slug, slug))
      .limit(1);

    if (!row) {
      return { title: "Bouquet Not Found — Nocturne" };
    }

    return {
      title: `For ${row.recipientName} — ${row.title} | Nocturne`,
      description: row.message.slice(0, 140),
    };
  } catch (err) {
    console.error("Metadata fetch failed:", err);
    return { title: "Nocturne — Liminal Digital Bouquet" };
  }
}

export default async function RecipientBouquetPage({ params }: Props) {
  const { slug } = await params;
  if (!/^[a-zA-Z0-9_-]{3,80}$/.test(slug)) {
    notFound();
  }

  let row;
  try {
    const [found] = await db
      .select()
      .from(bouquets)
      .where(eq(bouquets.slug, slug))
      .limit(1);
    row = found;
  } catch (err) {
    console.error("Bouquet fetch failed:", err);
    notFound();
  }

  if (!row) {
    notFound();
  }

  const viewerHash = await getExistingCreatorTokenHash();
  let hasHearted = false;
  if (viewerHash) {
    try {
      const [r] = await db
        .select({ id: bouquetReactions.id })
        .from(bouquetReactions)
        .where(
          and(
            eq(bouquetReactions.bouquetId, row.id),
            eq(bouquetReactions.visitorTokenHash, viewerHash)
          )
        )
        .limit(1);
      hasHearted = Boolean(r);
    } catch {
      hasHearted = false;
    }
  }

  const dto = toPublicBouquetDTO(row, {
    viewerTokenHash: viewerHash,
    hasHearted,
  });

  return <RecipientSanctuary initialBouquet={dto} initialHearted={hasHearted} />;
}
