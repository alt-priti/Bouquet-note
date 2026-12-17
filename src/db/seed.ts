import "dotenv/config";
import { db } from "./index";
import { bouquets } from "./schema";
import { CURATED_BOUQUETS } from "../lib/curated-bouquets";

async function runSeed() {
  console.log("Seeding Nocturne bouquets...");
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
  console.log(
    `Seed complete (${CURATED_BOUQUETS.length} curated records ensured).`
  );
  process.exit(0);
}

runSeed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
