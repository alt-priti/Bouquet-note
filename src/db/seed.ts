import "dotenv/config";
import { db } from "./index";
import { bouquets, type NewBouquetRow } from "./schema";
import { autoArrangeBouquet } from "../lib/flowers";
import type { PlacedStem } from "../lib/bouquet-types";

function makeStem(
  id: string,
  flowerId: string,
  idx: number
): PlacedStem {
  return {
    id,
    flowerId,
    x: 50,
    y: 62,
    scale: 1,
    rotation: 0,
    zIndex: idx + 1,
    flipX: false,
    phaseOffset: Number(((idx * 0.21) % 1).toFixed(2)),
  };
}

const SEED_BOUQUETS: NewBouquetRow[] = [
  {
    slug: "vesper-for-elena",
    title: "Vesper Stillness",
    recipientName: "Elena",
    senderName: "M.",
    message:
      "For the quiet hour right after rain when the streetlights flicker gold. I left these drifting in the dark so you have something soft to return to.",
    cardTheme: "obsidian",
    wrapperStyle: "organza",
    backdropPreset: "void",
    animationMode: "sway",
    animationIntensity: "calm",
    atmosphereJson: { fog: true, pollen: true, grain: true, halo: true },
    stemsJson: autoArrangeBouquet([
      makeStem("e-1", "silver-eucalyptus", 0),
      makeStem("e-2", "silver-eucalyptus", 1),
      makeStem("e-3", "phantom-babys-breath", 2),
      makeStem("e-4", "ghost-white-tulip", 3),
      makeStem("e-5", "starlight-lily", 4),
      makeStem("e-6", "ivory-garden-rose", 5),
      makeStem("e-7", "obsidian-calla-lily", 6),
      makeStem("e-8", "dusty-blush-peony", 7),
    ]),
    isPublic: true,
    isFeatured: true,
    heartCount: 48,
    viewCount: 214,
  },
  {
    slug: "velvet-eclipse-julian",
    title: "Velvet Eclipse",
    recipientName: "Julian",
    senderName: "Sora",
    message:
      "You always notice the shadows everyone else walks past. A bundle of obsidian callas and twilight delphinium, breathing slowly for you.",
    cardTheme: "rose",
    wrapperStyle: "silk",
    backdropPreset: "midnight-halo",
    animationMode: "orbit",
    animationIntensity: "balanced",
    atmosphereJson: { fog: true, pollen: true, grain: true, halo: true },
    stemsJson: autoArrangeBouquet([
      makeStem("j-1", "midnight-eucalyptus", 0),
      makeStem("j-2", "silver-eucalyptus", 1),
      makeStem("j-3", "phantom-babys-breath", 2),
      makeStem("j-4", "twilight-delphinium", 3),
      makeStem("j-5", "twilight-delphinium", 4),
      makeStem("j-6", "obsidian-calla-lily", 5),
      makeStem("j-7", "obsidian-calla-lily", 6),
      makeStem("j-8", "moonlight-peony", 7),
      makeStem("j-9", "twilight-plum-tulip", 8),
    ]),
    isPublic: true,
    isFeatured: true,
    heartCount: 62,
    viewCount: 309,
  },
  {
    slug: "pearl-fog-nora",
    title: "Borrowed Moonlight",
    recipientName: "Nora",
    senderName: "C.",
    message:
      "Some days feel like waiting in an empty station before dawn. Hold onto these pale petals until the train arrives.",
    cardTheme: "pearl",
    wrapperStyle: "newsprint",
    backdropPreset: "fog-horizon",
    animationMode: "drift",
    animationIntensity: "calm",
    atmosphereJson: { fog: true, pollen: true, grain: true, halo: true },
    stemsJson: autoArrangeBouquet([
      makeStem("n-1", "silver-eucalyptus", 0),
      makeStem("n-2", "phantom-babys-breath", 1),
      makeStem("n-3", "phantom-babys-breath", 2),
      makeStem("n-4", "silver-delphinium", 3),
      makeStem("n-5", "ghost-white-tulip", 4),
      makeStem("n-6", "pearl-calla-lily", 5),
      makeStem("n-7", "champagne-ranunculus", 6),
      makeStem("n-8", "ivory-garden-rose", 7),
    ]),
    isPublic: true,
    isFeatured: true,
    heartCount: 37,
    viewCount: 186,
  },
  {
    slug: "crimson-ember-clara",
    title: "After Midnight",
    recipientName: "Clara",
    senderName: "R.",
    message:
      "If the room feels too bright tonight, dim the lamp and watch these glow slowly instead. Happy anniversary, quietly.",
    cardTheme: "gold",
    wrapperStyle: "velvet",
    backdropPreset: "rose-mist",
    animationMode: "pulse",
    animationIntensity: "balanced",
    atmosphereJson: { fog: true, pollen: true, grain: true, halo: true },
    stemsJson: autoArrangeBouquet([
      makeStem("c-1", "midnight-eucalyptus", 0),
      makeStem("c-2", "gilded-dust-sprig", 1),
      makeStem("c-3", "gilded-dust-sprig", 2),
      makeStem("c-4", "twilight-plum-tulip", 3),
      makeStem("c-5", "crimson-nocturne-rose", 4),
      makeStem("c-6", "crimson-nocturne-rose", 5),
      makeStem("c-7", "dusty-blush-peony", 6),
      makeStem("c-8", "champagne-ranunculus", 7),
    ]),
    isPublic: true,
    isFeatured: true,
    heartCount: 54,
    viewCount: 277,
  },
  {
    slug: "slow-thaw-theo",
    title: "First Breathing Frost",
    recipientName: "Theo",
    senderName: "Mae",
    message:
      "Nothing rushes out here. Just silver leaves, champagne petals, and a slow breath reminding you that you're doing fine.",
    cardTheme: "obsidian",
    wrapperStyle: "organza",
    backdropPreset: "silver-eclipse",
    animationMode: "bloom",
    animationIntensity: "calm",
    atmosphereJson: { fog: true, pollen: false, grain: true, halo: true },
    stemsJson: autoArrangeBouquet([
      makeStem("t-1", "silver-eucalyptus", 0),
      makeStem("t-2", "midnight-eucalyptus", 1),
      makeStem("t-3", "gilded-dust-sprig", 2),
      makeStem("t-4", "starlight-lily", 3),
      makeStem("t-5", "ghost-white-tulip", 4),
      makeStem("t-6", "champagne-ranunculus", 5),
      makeStem("t-7", "ivory-garden-rose", 6),
      makeStem("t-8", "moonlight-peony", 7),
    ]),
    isPublic: true,
    isFeatured: true,
    heartCount: 29,
    viewCount: 142,
  },
  {
    slug: "twilight-study-hannah",
    title: "Study in Pale Blue",
    recipientName: "Hannah",
    senderName: "K.",
    message:
      "Remember that museum corridor at 4:50pm before closing? This is that exact color, kept in stems.",
    cardTheme: "obsidian",
    wrapperStyle: "bare",
    backdropPreset: "midnight-halo",
    animationMode: "drift",
    animationIntensity: "hypnotic",
    atmosphereJson: { fog: true, pollen: true, grain: true, halo: true },
    stemsJson: autoArrangeBouquet([
      makeStem("h-1", "phantom-babys-breath", 0),
      makeStem("h-2", "silver-delphinium", 1),
      makeStem("h-3", "twilight-delphinium", 2),
      makeStem("h-4", "twilight-delphinium", 3),
      makeStem("h-5", "starlight-lily", 4),
      makeStem("h-6", "moonlight-peony", 5),
      makeStem("h-7", "pearl-calla-lily", 6),
    ]),
    isPublic: true,
    isFeatured: false,
    heartCount: 19,
    viewCount: 95,
  },
  {
    slug: "rose-veil-aria",
    title: "Antique Rose Veil",
    recipientName: "Aria",
    senderName: "Devon",
    message:
      "For every small kindness you didn't think anyone remembered. I kept them all.",
    cardTheme: "rose",
    wrapperStyle: "organza",
    backdropPreset: "rose-mist",
    animationMode: "bloom",
    animationIntensity: "balanced",
    atmosphereJson: { fog: true, pollen: true, grain: true, halo: true },
    stemsJson: autoArrangeBouquet([
      makeStem("a-1", "silver-eucalyptus", 0),
      makeStem("a-2", "phantom-babys-breath", 1),
      makeStem("a-3", "dusty-blush-peony", 2),
      makeStem("a-4", "dusty-blush-peony", 3),
      makeStem("a-5", "crimson-nocturne-rose", 4),
      makeStem("a-6", "ivory-garden-rose", 5),
      makeStem("a-7", "ghost-white-tulip", 6),
    ]),
    isPublic: true,
    isFeatured: false,
    heartCount: 41,
    viewCount: 168,
  },
  {
    slug: "solstice-arc-linus",
    title: "Solstice Orbit",
    recipientName: "Linus",
    senderName: "I.",
    message:
      "Across three time zones and a hundred quiet texts — still circling the same constellation.",
    cardTheme: "gold",
    wrapperStyle: "silk",
    backdropPreset: "silver-eclipse",
    animationMode: "orbit",
    animationIntensity: "hypnotic",
    atmosphereJson: { fog: false, pollen: true, grain: true, halo: true },
    stemsJson: autoArrangeBouquet([
      makeStem("l-1", "gilded-dust-sprig", 0),
      makeStem("l-2", "midnight-eucalyptus", 1),
      makeStem("l-3", "starlight-lily", 2),
      makeStem("l-4", "obsidian-calla-lily", 3),
      makeStem("l-5", "champagne-ranunculus", 4),
      makeStem("l-6", "pearl-calla-lily", 5),
    ]),
    isPublic: true,
    isFeatured: false,
    heartCount: 24,
    viewCount: 112,
  },
];

async function runSeed() {
  console.log("Seeding Nocturne bouquets...");
  for (const item of SEED_BOUQUETS) {
    await db
      .insert(bouquets)
      .values(item)
      .onConflictDoNothing({ target: bouquets.slug });
  }
  console.log(`Seed complete (${SEED_BOUQUETS.length} curated records ensured).`);
  process.exit(0);
}

runSeed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
