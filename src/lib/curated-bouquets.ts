import type {
  AnimationIntensity,
  AnimationMode,
  AtmosphereConfig,
  BackdropPreset,
  CardTheme,
  PlacedStem,
  PublicBouquetDTO,
  WrapperStyle,
} from "./bouquet-types";
import { autoArrangeBouquet } from "./flowers";

function makeStem(id: string, flowerId: string, idx: number): PlacedStem {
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

export interface CuratedBouquetSpec {
  slug: string;
  title: string;
  recipientName: string;
  senderName: string;
  message: string;
  cardTheme: CardTheme;
  wrapperStyle: WrapperStyle;
  backdropPreset: BackdropPreset;
  animationMode: AnimationMode;
  animationIntensity: AnimationIntensity;
  atmosphere: AtmosphereConfig;
  stems: PlacedStem[];
  isFeatured: boolean;
  heartCount: number;
  viewCount: number;
  createdAt: string;
}

export const CURATED_BOUQUETS: CuratedBouquetSpec[] = [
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
    atmosphere: { fog: true, pollen: true, grain: true, halo: true },
    stems: autoArrangeBouquet([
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
    isFeatured: true,
    heartCount: 62,
    viewCount: 309,
    createdAt: "2026-01-11T18:24:00.000Z",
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
    atmosphere: { fog: true, pollen: true, grain: true, halo: true },
    stems: autoArrangeBouquet([
      makeStem("c-1", "midnight-eucalyptus", 0),
      makeStem("c-2", "gilded-dust-sprig", 1),
      makeStem("c-3", "gilded-dust-sprig", 2),
      makeStem("c-4", "twilight-plum-tulip", 3),
      makeStem("c-5", "crimson-nocturne-rose", 4),
      makeStem("c-6", "crimson-nocturne-rose", 5),
      makeStem("c-7", "dusty-blush-peony", 6),
      makeStem("c-8", "champagne-ranunculus", 7),
    ]),
    isFeatured: true,
    heartCount: 54,
    viewCount: 277,
    createdAt: "2026-01-09T21:03:00.000Z",
  },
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
    atmosphere: { fog: true, pollen: true, grain: true, halo: true },
    stems: autoArrangeBouquet([
      makeStem("e-1", "silver-eucalyptus", 0),
      makeStem("e-2", "silver-eucalyptus", 1),
      makeStem("e-3", "phantom-babys-breath", 2),
      makeStem("e-4", "ghost-white-tulip", 3),
      makeStem("e-5", "starlight-lily", 4),
      makeStem("e-6", "ivory-garden-rose", 5),
      makeStem("e-7", "obsidian-calla-lily", 6),
      makeStem("e-8", "dusty-blush-peony", 7),
    ]),
    isFeatured: true,
    heartCount: 48,
    viewCount: 214,
    createdAt: "2026-01-08T20:41:00.000Z",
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
    atmosphere: { fog: true, pollen: true, grain: true, halo: true },
    stems: autoArrangeBouquet([
      makeStem("a-1", "silver-eucalyptus", 0),
      makeStem("a-2", "phantom-babys-breath", 1),
      makeStem("a-3", "dusty-blush-peony", 2),
      makeStem("a-4", "dusty-blush-peony", 3),
      makeStem("a-5", "crimson-nocturne-rose", 4),
      makeStem("a-6", "ivory-garden-rose", 5),
      makeStem("a-7", "ghost-white-tulip", 6),
    ]),
    isFeatured: false,
    heartCount: 41,
    viewCount: 168,
    createdAt: "2026-01-06T16:12:00.000Z",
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
    atmosphere: { fog: true, pollen: true, grain: true, halo: true },
    stems: autoArrangeBouquet([
      makeStem("n-1", "silver-eucalyptus", 0),
      makeStem("n-2", "phantom-babys-breath", 1),
      makeStem("n-3", "phantom-babys-breath", 2),
      makeStem("n-4", "silver-delphinium", 3),
      makeStem("n-5", "ghost-white-tulip", 4),
      makeStem("n-6", "pearl-calla-lily", 5),
      makeStem("n-7", "champagne-ranunculus", 6),
      makeStem("n-8", "ivory-garden-rose", 7),
    ]),
    isFeatured: true,
    heartCount: 37,
    viewCount: 186,
    createdAt: "2026-01-05T22:47:00.000Z",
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
    atmosphere: { fog: true, pollen: false, grain: true, halo: true },
    stems: autoArrangeBouquet([
      makeStem("t-1", "silver-eucalyptus", 0),
      makeStem("t-2", "midnight-eucalyptus", 1),
      makeStem("t-3", "gilded-dust-sprig", 2),
      makeStem("t-4", "starlight-lily", 3),
      makeStem("t-5", "ghost-white-tulip", 4),
      makeStem("t-6", "champagne-ranunculus", 5),
      makeStem("t-7", "ivory-garden-rose", 6),
      makeStem("t-8", "moonlight-peony", 7),
    ]),
    isFeatured: true,
    heartCount: 29,
    viewCount: 142,
    createdAt: "2026-01-03T11:26:00.000Z",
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
    atmosphere: { fog: false, pollen: true, grain: true, halo: true },
    stems: autoArrangeBouquet([
      makeStem("l-1", "gilded-dust-sprig", 0),
      makeStem("l-2", "midnight-eucalyptus", 1),
      makeStem("l-3", "starlight-lily", 2),
      makeStem("l-4", "obsidian-calla-lily", 3),
      makeStem("l-5", "champagne-ranunculus", 4),
      makeStem("l-6", "pearl-calla-lily", 5),
    ]),
    isFeatured: false,
    heartCount: 24,
    viewCount: 112,
    createdAt: "2026-01-02T14:58:00.000Z",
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
    atmosphere: { fog: true, pollen: true, grain: true, halo: true },
    stems: autoArrangeBouquet([
      makeStem("h-1", "phantom-babys-breath", 0),
      makeStem("h-2", "silver-delphinium", 1),
      makeStem("h-3", "twilight-delphinium", 2),
      makeStem("h-4", "twilight-delphinium", 3),
      makeStem("h-5", "starlight-lily", 4),
      makeStem("h-6", "moonlight-peony", 5),
      makeStem("h-7", "pearl-calla-lily", 6),
    ]),
    isFeatured: false,
    heartCount: 19,
    viewCount: 95,
    createdAt: "2026-01-01T09:15:00.000Z",
  },
];

export function curatedToDTO(spec: CuratedBouquetSpec): PublicBouquetDTO {
  return {
    id: `curated-${spec.slug}`,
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
    atmosphere: spec.atmosphere,
    stems: spec.stems,
    isPublic: true,
    isFeatured: spec.isFeatured,
    viewCount: spec.viewCount,
    heartCount: spec.heartCount,
    createdAt: spec.createdAt,
    updatedAt: spec.createdAt,
    isOwner: false,
    hasHearted: false,
  };
}

export interface CuratedFilterOptions {
  mode?: string | null;
  backdrop?: string | null;
  q?: string | null;
  mine?: boolean;
  featured?: boolean;
  limit?: number;
  sort?: "home" | "recent";
}

export function filterCuratedBouquets(
  options: CuratedFilterOptions
): PublicBouquetDTO[] {
  const { mode, backdrop, q, mine, featured, limit = 48, sort = "recent" } =
    options;

  // Without a database there is no personal archive.
  if (mine) return [];

  let items = CURATED_BOUQUETS.map(curatedToDTO);

  if (featured) {
    items = items.filter((b) => b.isFeatured);
  }
  if (mode) {
    items = items.filter((b) => b.animationMode === mode);
  }
  if (backdrop) {
    items = items.filter((b) => b.backdropPreset === backdrop);
  }
  if (q && q.trim().length > 0) {
    const needle = q.trim().toLowerCase();
    items = items.filter(
      (b) =>
        b.title.toLowerCase().includes(needle) ||
        b.recipientName.toLowerCase().includes(needle) ||
        b.senderName.toLowerCase().includes(needle) ||
        b.message.toLowerCase().includes(needle)
    );
  }

  items.sort((a, b) => {
    if (a.isFeatured !== b.isFeatured) return a.isFeatured ? -1 : 1;
    if (sort === "home") return b.heartCount - a.heartCount;
    return b.createdAt.localeCompare(a.createdAt);
  });

  return items.slice(0, limit);
}
