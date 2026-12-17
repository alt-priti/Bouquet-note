import type {
  AnimationMode,
  AnimationIntensity,
  BackdropPreset,
  CardTheme,
  WrapperStyle,
  PlacedStem,
} from "./bouquet-types";

export type FlowerCategory = "focal" | "secondary" | "foliage" | "filler";

export interface FlowerSpecimen {
  id: string;
  name: string;
  latinName: string;
  category: FlowerCategory;
  meaning: string;
  colorHex: string;
  imageSrc: string;
  filterCss?: string;
  defaultScale: number;
  aspectClass?: string;
  bloomHeight: number; // relative visual height multiplier in bouquet canvas
}

export const FLOWER_CATALOG: FlowerSpecimen[] = [
  {
    id: "ivory-garden-rose",
    name: "Alabaster Rose",
    latinName: "Rosa alba",
    category: "focal",
    meaning: "Quiet devotion & pale stillness",
    colorHex: "#F4F2EE",
    imageSrc: "/images/stems/stem-white-rose.png",
    defaultScale: 1.0,
    bloomHeight: 1.0,
  },
  {
    id: "crimson-nocturne-rose",
    name: "Crimson Nocturne",
    latinName: "Rosa obscura",
    category: "focal",
    meaning: "Secret longing kept past midnight",
    colorHex: "#7A2E3B",
    imageSrc: "/images/stems/stem-white-rose.png",
    filterCss: "brightness(0.68) sepia(0.85) hue-rotate(306deg) saturate(2.35) contrast(1.18)",
    defaultScale: 0.96,
    bloomHeight: 0.98,
  },
  {
    id: "obsidian-calla-lily",
    name: "Obsidian Calla",
    latinName: "Zantedeschia nigra",
    category: "focal",
    meaning: "Velvet mystery & unspoken grace",
    colorHex: "#463147",
    imageSrc: "/images/stems/stem-black-calla.png",
    defaultScale: 1.06,
    bloomHeight: 1.12,
  },
  {
    id: "pearl-calla-lily",
    name: "Pearl Calla",
    latinName: "Zantedeschia alba",
    category: "focal",
    meaning: "Soft rebirth in quiet rooms",
    colorHex: "#E6DDD0",
    imageSrc: "/images/stems/stem-black-calla.png",
    filterCss: "invert(0.84) hue-rotate(175deg) saturate(0.32) brightness(1.02) contrast(0.95)",
    defaultScale: 0.98,
    bloomHeight: 1.08,
  },
  {
    id: "dusty-blush-peony",
    name: "Dusty Peony",
    latinName: "Paeonia suffruticosa",
    category: "focal",
    meaning: "Lingering tenderness & warm memory",
    colorHex: "#C8A2B0",
    imageSrc: "/images/stems/stem-blush-peony.png",
    defaultScale: 1.05,
    bloomHeight: 1.0,
  },
  {
    id: "moonlight-peony",
    name: "Moonlight Peony",
    latinName: "Paeonia luna",
    category: "focal",
    meaning: "Borrowed light & serene dreams",
    colorHex: "#D8DCE6",
    imageSrc: "/images/stems/stem-blush-peony.png",
    filterCss: "saturate(0.18) brightness(1.16) contrast(1.02)",
    defaultScale: 1.0,
    bloomHeight: 0.98,
  },
  {
    id: "ghost-white-tulip",
    name: "Ghost Tulip",
    latinName: "Tulipa gesneriana",
    category: "secondary",
    meaning: "Fragile honesty & translucent hope",
    colorHex: "#EFEAE1",
    imageSrc: "/images/stems/stem-white-tulip.png",
    defaultScale: 1.04,
    bloomHeight: 1.12,
  },
  {
    id: "twilight-plum-tulip",
    name: "Dusk Tulip",
    latinName: "Tulipa vespera",
    category: "secondary",
    meaning: "Distant echo of an evening walk",
    colorHex: "#8C6F8E",
    imageSrc: "/images/stems/stem-white-tulip.png",
    filterCss: "brightness(0.84) sepia(0.55) hue-rotate(242deg) saturate(1.55) contrast(1.08)",
    defaultScale: 0.98,
    bloomHeight: 1.08,
  },
  {
    id: "champagne-ranunculus",
    name: "Champagne Ranunculus",
    latinName: "Ranunculus asiaticus",
    category: "secondary",
    meaning: "Quiet radiance & gilded patience",
    colorHex: "#E2CEB0",
    imageSrc: "/images/stems/stem-ranunculus.png",
    defaultScale: 0.92,
    bloomHeight: 0.96,
  },
  {
    id: "twilight-delphinium",
    name: "Twilight Delphinium",
    latinName: "Delphinium elatum",
    category: "secondary",
    meaning: "Liminal sky & distant horizons",
    colorHex: "#8A95C7",
    imageSrc: "/images/stems/stem-blue-delphinium.png",
    defaultScale: 1.18,
    bloomHeight: 1.28,
  },
  {
    id: "silver-delphinium",
    name: "Frost Delphinium",
    latinName: "Delphinium glaciale",
    category: "secondary",
    meaning: "Clarity found in silence",
    colorHex: "#C7CDD6",
    imageSrc: "/images/stems/stem-blue-delphinium.png",
    filterCss: "saturate(0.16) brightness(1.18) contrast(1.02)",
    defaultScale: 1.14,
    bloomHeight: 1.24,
  },
  {
    id: "starlight-lily",
    name: "Lily of the Valley",
    latinName: "Convallaria majalis",
    category: "secondary",
    meaning: "Return of quiet happiness",
    colorHex: "#DCE4D8",
    imageSrc: "/images/stems/stem-white-lily.png",
    defaultScale: 1.05,
    bloomHeight: 1.12,
  },
  {
    id: "silver-eucalyptus",
    name: "Silver Eucalyptus",
    latinName: "Eucalyptus cinerea",
    category: "foliage",
    meaning: "Breath, calm & sanctuary",
    colorHex: "#7C9082",
    imageSrc: "/images/stems/stem-eucalyptus.png",
    defaultScale: 1.16,
    bloomHeight: 1.22,
  },
  {
    id: "midnight-eucalyptus",
    name: "Shadow Eucalyptus",
    latinName: "Eucalyptus umbra",
    category: "foliage",
    meaning: "Stillness beneath tall pines",
    colorHex: "#4B5D55",
    imageSrc: "/images/stems/stem-eucalyptus.png",
    filterCss: "brightness(0.72) hue-rotate(15deg) saturate(0.85) contrast(1.1)",
    defaultScale: 1.15,
    bloomHeight: 1.2,
  },
  {
    id: "phantom-babys-breath",
    name: "Phantom Veil",
    latinName: "Gypsophila paniculata",
    category: "filler",
    meaning: "Ethereal permanence & drifting mist",
    colorHex: "#F0EEE9",
    imageSrc: "/images/stems/stem-babys-breath.png",
    defaultScale: 1.18,
    bloomHeight: 1.18,
  },
  {
    id: "gilded-dust-sprig",
    name: "Gilded Mist",
    latinName: "Gypsophila aurea",
    category: "filler",
    meaning: "Warm ember kept in memory",
    colorHex: "#D4AF37",
    imageSrc: "/images/stems/stem-babys-breath.png",
    filterCss: "sepia(0.88) hue-rotate(6deg) saturate(1.45) brightness(0.98)",
    defaultScale: 1.12,
    bloomHeight: 1.15,
  },
];

export const FLOWER_MAP: Record<string, FlowerSpecimen> = Object.fromEntries(
  FLOWER_CATALOG.map((f) => [f.id, f])
);

export const ANIMATION_MODE_META: Record<
  AnimationMode,
  {
    label: string;
    subtitle: string;
    description: string;
    durationBase: number;
  }
> = {
  sway: {
    label: "Liminal Sway",
    subtitle: "Wind & stillness",
    description: "Gentle organic pendulum breeze anchored at the bouquet stem.",
    durationBase: 6.4,
  },
  bloom: {
    label: "Slow Bloom",
    subtitle: "Unfurling breath",
    description: "Stems exhale and blossom slowly outward from darkness.",
    durationBase: 7.2,
  },
  drift: {
    label: "Ethereal Drift",
    subtitle: "Zero gravity",
    description: "Weightless vertical suspension like blossoms floating in mist.",
    durationBase: 8.4,
  },
  pulse: {
    label: "Twilight Pulse",
    subtitle: "Luminous glow",
    description: "Subtle rim-light aura breathes softly across translucent petals.",
    durationBase: 5.6,
  },
  orbit: {
    label: "Celestial Orbit",
    subtitle: "Arcing drift",
    description: "Hypnotic figure-eight orbital motion around the silent center.",
    durationBase: 10.0,
  },
};

export const INTENSITY_MULTIPLIERS: Record<
  AnimationIntensity,
  { label: string; speed: number; amp: number }
> = {
  calm: { label: "Calm", speed: 1.38, amp: 0.65 },
  balanced: { label: "Balanced", speed: 1.0, amp: 1.0 },
  hypnotic: { label: "Hypnotic", speed: 0.72, amp: 1.48 },
};

export const BACKDROP_META: Record<
  BackdropPreset,
  { label: string; swatch: string; overlayStyle: string }
> = {
  void: {
    label: "Obsidian Void",
    swatch: "#050506",
    overlayStyle:
      "radial-gradient(circle at 50% 42%, rgba(255,255,255,0.035) 0%, rgba(0,0,0,0) 58%)",
  },
  "midnight-halo": {
    label: "Midnight Halo",
    swatch: "#191E31",
    overlayStyle:
      "radial-gradient(circle at 50% 40%, rgba(122,138,188,0.18) 0%, rgba(30,36,62,0.08) 38%, rgba(0,0,0,0) 72%)",
  },
  "fog-horizon": {
    label: "Foggy Horizon",
    swatch: "#26282A",
    overlayStyle:
      "radial-gradient(ellipse 85% 42% at 50% 62%, rgba(215,212,205,0.13) 0%, rgba(110,112,115,0.05) 48%, rgba(0,0,0,0) 78%)",
  },
  "silver-eclipse": {
    label: "Silver Eclipse",
    swatch: "#2E2B26",
    overlayStyle:
      "radial-gradient(circle at 50% 38%, rgba(230,221,208,0.15) 0%, rgba(190,175,152,0.06) 36%, rgba(0,0,0,0) 68%)",
  },
  "rose-mist": {
    label: "Rose Mist",
    swatch: "#2C1D24",
    overlayStyle:
      "radial-gradient(circle at 50% 44%, rgba(200,162,176,0.17) 0%, rgba(92,54,70,0.08) 38%, rgba(0,0,0,0) 70%)",
  },
};

export const WRAPPER_META: Record<
  WrapperStyle,
  { label: string; description: string }
> = {
  organza: { label: "Sheer Organza", description: "Ghostly charcoal silk bow" },
  silk: { label: "Obsidian Silk", description: "Matte black trailing ribbon" },
  newsprint: { label: "Archive Paper", description: "Vellum parchment cone" },
  velvet: { label: "Velvet Wrap", description: "Deep wine velvet tie" },
  bare: { label: "Bare Stems", description: "Floating unbound flora" },
};

export const CARD_THEME_META: Record<
  CardTheme,
  {
    label: string;
    bgClass: string;
    textClass: string;
    mutedClass: string;
    borderClass: string;
    sealColor: string;
  }
> = {
  obsidian: {
    label: "Obsidian",
    bgClass: "bg-[#09090B]/92",
    textClass: "text-[#F4F2EE]",
    mutedClass: "text-[#A8A39B]",
    borderClass: "border-white/15",
    sealColor: "#E6DDD0",
  },
  pearl: {
    label: "Pale Pearl",
    bgClass: "bg-[#EAE6DF]/96",
    textClass: "text-[#141312]",
    mutedClass: "text-[#5C574F]",
    borderClass: "border-[#D4CEC3]",
    sealColor: "#3D3832",
  },
  rose: {
    label: "Dusty Rose",
    bgClass: "bg-[#1A1216]/94",
    textClass: "text-[#F2E6EA]",
    mutedClass: "text-[#C8A2B0]",
    borderClass: "border-[#C8A2B0]/30",
    sealColor: "#C8A2B0",
  },
  gold: {
    label: "Phantom Gold",
    bgClass: "bg-[#110F0B]/94",
    textClass: "text-[#F6F1E5]",
    mutedClass: "text-[#D4AF37]",
    borderClass: "border-[#D4AF37]/32",
    sealColor: "#D4AF37",
  },
};

export const WHISPER_PROMPTS = [
  "Found this quiet light and thought of you. No rush, just wanted something gentle to wait in your evening.",
  "For the nights that stretch too long — may something soft still bloom in the dark for you.",
  "I couldn't hand you these in person, so I left them drifting here between midnight and morning.",
  "A small stillness kept just for you. Come back whenever the room feels loud.",
];

export const LOOKBOOK_REFERENCES = [
  {
    id: "ref-white-roses",
    title: "Chiaroscuro White Roses",
    caption: "Alabaster stillness against void",
    mood: "Liminal Sway",
    imageUrl:
      "https://images.pexels.com/photos/8443842/pexels-photo-8443842.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=1200&w=800",
    credit: "juv",
    presetMode: "sway" as AnimationMode,
    presetBackdrop: "void" as BackdropPreset,
  },
  {
    id: "ref-red-tulips",
    title: "Crimson Dusk Tulips",
    caption: "Warm twilight rim study",
    mood: "Twilight Pulse",
    imageUrl:
      "https://images.pexels.com/photos/15885343/pexels-photo-15885343.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=1200&w=800",
    credit: "Lara",
    presetMode: "pulse" as AnimationMode,
    presetBackdrop: "rose-mist" as BackdropPreset,
  },
  {
    id: "ref-poppy-dark",
    title: "Shadow Poppy Study",
    caption: "Suspended ember & velvet stem",
    mood: "Ethereal Drift",
    imageUrl:
      "https://images.pexels.com/photos/32343206/pexels-photo-32343206.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=1200&w=800",
    credit: "Golboo Maghooli",
    presetMode: "drift" as AnimationMode,
    presetBackdrop: "fog-horizon" as BackdropPreset,
  },
  {
    id: "ref-pink-chrysanthemum",
    title: "Dusty Mist Chrysanthemum",
    caption: "Soft grain & diffused bloom",
    mood: "Slow Bloom",
    imageUrl:
      "https://images.pexels.com/photos/40503082/pexels-photo-40503082.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=1200&w=800",
    credit: "Chinar Minar",
    presetMode: "bloom" as AnimationMode,
    presetBackdrop: "midnight-halo" as BackdropPreset,
  },
];

/**
 * Arranges existing stems into a natural editorial Pinterest-style hand-tied fan bouquet.
 */
export function autoArrangeBouquet(stems: PlacedStem[]): PlacedStem[] {
  if (stems.length === 0) return stems;

  // Separate background (foliage/filler), tall secondary, and focal blooms
  const ordered = [...stems].sort((a, b) => {
    const rank = (id: string) => {
      const cat = FLOWER_MAP[id]?.category;
      if (cat === "foliage") return 0;
      if (cat === "filler") return 1;
      if (cat === "secondary") return 2;
      return 3;
    };
    return rank(a.flowerId) - rank(b.flowerId);
  });

  const foliageItems = ordered.filter(
    (s) =>
      FLOWER_MAP[s.flowerId]?.category === "foliage" ||
      FLOWER_MAP[s.flowerId]?.category === "filler"
  );
  const tallItems = ordered.filter(
    (s) => FLOWER_MAP[s.flowerId]?.category === "secondary"
  );
  const focalItems = ordered.filter(
    (s) => FLOWER_MAP[s.flowerId]?.category === "focal"
  );

  const arranged: PlacedStem[] = [];
  let z = 1;

  // Layer 1: Foliage & filler fan wide across rear
  foliageItems.forEach((item, idx) => {
    const count = foliageItems.length;
    const t = count === 1 ? 0 : (idx / (count - 1)) * 2 - 1; // -1..1
    const angle = t * 34 + (idx % 2 === 0 ? -4 : 4);
    const x = 50 + t * Math.min(22, 10 + count * 3.2);
    const y = 60 - Math.abs(t) * 2 + (idx % 2) * 3;
    arranged.push({
      ...item,
      x: Number(x.toFixed(1)),
      y: Number(y.toFixed(1)),
      rotation: Number(angle.toFixed(1)),
      scale: Number((FLOWER_MAP[item.flowerId]?.defaultScale ?? 1.1).toFixed(2)),
      zIndex: z++,
      flipX: idx % 2 === 1,
      phaseOffset: Number(((idx * 0.23) % 1).toFixed(2)),
    });
  });

  // Layer 2: Tall secondary spikes arcing gently
  tallItems.forEach((item, idx) => {
    const count = tallItems.length;
    const t = count === 1 ? 0.1 : (idx / (count - 1)) * 2 - 1;
    const angle = t * 24;
    const x = 50 + t * Math.min(18, 8 + count * 3.5);
    const y = 63 - (1 - Math.abs(t)) * 5;
    arranged.push({
      ...item,
      x: Number(x.toFixed(1)),
      y: Number(y.toFixed(1)),
      rotation: Number(angle.toFixed(1)),
      scale: Number((FLOWER_MAP[item.flowerId]?.defaultScale ?? 1.0).toFixed(2)),
      zIndex: z++,
      flipX: t < 0,
      phaseOffset: Number((((idx + 2) * 0.19) % 1).toFixed(2)),
    });
  });

  // Layer 3: Focal blooms clustered lushly low-center
  focalItems.forEach((item, idx) => {
    const count = focalItems.length;
    const positions = [
      { x: 50, y: 69, r: -2, s: 1.08 },
      { x: 37, y: 65, r: -18, s: 0.98 },
      { x: 63, y: 66, r: 17, s: 0.96 },
      { x: 44, y: 58, r: -8, s: 0.94 },
      { x: 57, y: 59, r: 9, s: 0.93 },
      { x: 30, y: 71, r: -28, s: 0.88 },
      { x: 70, y: 71, r: 27, s: 0.88 },
    ];
    const preset = positions[idx % positions.length];
    const spreadJitter = count > 7 ? ((idx - 6) % 5) * 3 : 0;
    arranged.push({
      ...item,
      x: Number((preset.x + spreadJitter).toFixed(1)),
      y: Number((preset.y - Math.floor(idx / 7) * 4).toFixed(1)),
      rotation: Number((preset.r + spreadJitter * 0.8).toFixed(1)),
      scale: Number(
        (
          (FLOWER_MAP[item.flowerId]?.defaultScale ?? 1.0) *
          preset.s
        ).toFixed(2)
      ),
      zIndex: z++,
      flipX: idx % 3 === 1,
      phaseOffset: Number((((idx + 1) * 0.31) % 1).toFixed(2)),
    });
  });

  return arranged;
}

export function createStarterBouquet(): PlacedStem[] {
  return autoArrangeBouquet([
    { id: "st-1", flowerId: "silver-eucalyptus", x: 34, y: 58, scale: 1.16, rotation: -24, zIndex: 1, flipX: false, phaseOffset: 0.05 },
    { id: "st-2", flowerId: "silver-eucalyptus", x: 66, y: 58, scale: 1.16, rotation: 26, zIndex: 2, flipX: true, phaseOffset: 0.42 },
    { id: "st-3", flowerId: "phantom-babys-breath", x: 50, y: 56, scale: 1.18, rotation: -4, zIndex: 3, flipX: false, phaseOffset: 0.18 },
    { id: "st-4", flowerId: "twilight-delphinium", x: 42, y: 58, scale: 1.12, rotation: -12, zIndex: 4, flipX: false, phaseOffset: 0.32 },
    { id: "st-5", flowerId: "ghost-white-tulip", x: 62, y: 61, scale: 1.02, rotation: 16, zIndex: 5, flipX: true, phaseOffset: 0.56 },
    { id: "st-6", flowerId: "ivory-garden-rose", x: 50, y: 68, scale: 1.06, rotation: -2, zIndex: 6, flipX: false, phaseOffset: 0.7 },
    { id: "st-7", flowerId: "obsidian-calla-lily", x: 38, y: 66, scale: 1.0, rotation: -18, zIndex: 7, flipX: false, phaseOffset: 0.82 },
    { id: "st-8", flowerId: "dusty-blush-peony", x: 61, y: 68, scale: 0.98, rotation: 16, zIndex: 8, flipX: true, phaseOffset: 0.25 },
  ]);
}
