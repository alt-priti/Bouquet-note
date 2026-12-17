import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getExistingCreatorTokenHash } from "@/lib/auth-cookie";
import { getBouquetSafe } from "@/server/bouquets-store";
import { RecipientSanctuary } from "@/components/RecipientSanctuary";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  try {
    const result = await getBouquetSafe(slug);

    if (!result) {
      return { title: "Bouquet Not Found — Nocturne" };
    }

    return {
      title: `For ${result.bouquet.recipientName} — ${result.bouquet.title} | Nocturne`,
      description: result.bouquet.message.slice(0, 140),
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

  const viewerHash = await getExistingCreatorTokenHash();
  const result = await getBouquetSafe(slug, {
    viewerTokenHash: viewerHash,
    trackView: false,
  });

  if (!result) {
    notFound();
  }

  return (
    <RecipientSanctuary
      initialBouquet={result.bouquet}
      initialHearted={result.bouquet.hasHearted ?? false}
    />
  );
}
