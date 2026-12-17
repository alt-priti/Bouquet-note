import React, { Suspense } from "react";
import { Navbar } from "@/components/Navbar";
import { StudioBuilder } from "@/components/StudioBuilder";

export const metadata = {
  title: "Studio — Nocturne Digital Bouquet Builder",
  description:
    "Compose animated liminal digital bouquets with dark chiaroscuro botanical stems, custom motion choreography, and poetic notes.",
};

export default function StudioPage() {
  return (
    <div className="min-h-screen bg-[#000000] text-[#F4F2EE]">
      <Navbar />
      <main>
        <Suspense
          fallback={
            <div className="flex min-h-[70vh] items-center justify-center text-sm text-[#A8A39B]">
              Preparing the obsidian atelier...
            </div>
          }
        >
          <StudioBuilder />
        </Suspense>
      </main>
    </div>
  );
}
