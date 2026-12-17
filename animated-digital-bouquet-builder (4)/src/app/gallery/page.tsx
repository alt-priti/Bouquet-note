import React from "react";
import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { bouquets, type BouquetRow } from "@/db/schema";
import { toPublicBouquetDTO } from "@/lib/bouquet-mapper";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { GalleryClient } from "@/components/GalleryClient";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Gallery — Nocturne Curated Liminal Bouquets",
  description:
    "Explore animated dark-aesthetic digital bouquets curated from the Nocturne studio.",
};

export default async function GalleryPage() {
  let rows: BouquetRow[] = [];
  try {
    rows = await db
      .select()
      .from(bouquets)
      .where(eq(bouquets.isPublic, true))
      .orderBy(desc(bouquets.isFeatured), desc(bouquets.createdAt))
      .limit(48);
  } catch (err) {
    console.error("Gallery initial fetch failed:", err);
  }

  const initial = rows.map((r) => toPublicBouquetDTO(r));

  return (
    <div className="min-h-screen bg-[#000000] text-[#F4F2EE]">
      <Navbar />
      <main>
        <GalleryClient initialBouquets={initial} />
      </main>
      <Footer />
    </div>
  );
}
