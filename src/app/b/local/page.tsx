import React from "react";
import type { Metadata } from "next";
import { LocalBouquetView } from "@/components/LocalBouquetView";

export const metadata: Metadata = {
  title: "A Bouquet For You — Nocturne",
  description:
    "Someone sealed a living bouquet into this link. Open it to watch it bloom.",
};

export default function LocalBouquetPage() {
  return <LocalBouquetView />;
}
