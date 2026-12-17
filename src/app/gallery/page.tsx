import React from "react";
import { listBouquetsSafe } from "@/server/bouquets-store";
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
  const { bouquets: initial } = await listBouquetsSafe({
    limit: 48,
    sort: "recent",
  });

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
