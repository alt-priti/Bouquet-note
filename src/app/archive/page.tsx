import React from "react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ArchiveClient } from "@/components/ArchiveClient";

export const metadata = {
  title: "My Archive — Nocturne",
  description: "Manage the digital bouquets you have composed and sealed.",
};

export default function ArchivePage() {
  return (
    <div className="min-h-screen bg-[#000000] text-[#F4F2EE]">
      <Navbar />
      <main>
        <ArchiveClient />
      </main>
      <Footer />
    </div>
  );
}
