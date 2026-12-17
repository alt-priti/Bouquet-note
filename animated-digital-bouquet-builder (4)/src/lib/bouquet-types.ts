import { z } from "zod";

export const ANIMATION_MODES = [
  "sway",
  "bloom",
  "drift",
  "pulse",
  "orbit",
] as const;
export type AnimationMode = (typeof ANIMATION_MODES)[number];

export const ANIMATION_INTENSITIES = ["calm", "balanced", "hypnotic"] as const;
export type AnimationIntensity = (typeof ANIMATION_INTENSITIES)[number];

export const WRAPPER_STYLES = [
  "organza",
  "silk",
  "newsprint",
  "velvet",
  "bare",
] as const;
export type WrapperStyle = (typeof WRAPPER_STYLES)[number];

export const BACKDROP_PRESETS = [
  "void",
  "midnight-halo",
  "fog-horizon",
  "silver-eclipse",
  "rose-mist",
] as const;
export type BackdropPreset = (typeof BACKDROP_PRESETS)[number];

export const CARD_THEMES = ["obsidian", "pearl", "rose", "gold"] as const;
export type CardTheme = (typeof CARD_THEMES)[number];

export interface AtmosphereConfig {
  fog: boolean;
  pollen: boolean;
  grain: boolean;
  halo: boolean;
}

export interface PlacedStem {
  id: string;
  flowerId: string;
  x: number; // 0..100 (% center horizontal)
  y: number; // 0..100 (% bottom-anchor or center vertical)
  scale: number; // 0.35..1.75
  rotation: number; // -85..85 deg
  zIndex: number;
  flipX: boolean;
  phaseOffset: number; // 0..1 deterministic animation phase
}

export const PlacedStemSchema = z.object({
  id: z.string().min(1).max(64),
  flowerId: z.string().min(1).max(64),
  x: z.number().finite().min(-5).max(105),
  y: z.number().finite().min(-5).max(115),
  scale: z.number().finite().min(0.35).max(1.8),
  rotation: z.number().finite().min(-180).max(180),
  zIndex: z.number().int().min(0).max(200),
  flipX: z.boolean().default(false),
  phaseOffset: z.number().finite().min(0).max(1).default(0),
});

export const AtmosphereSchema = z.object({
  fog: z.boolean().default(true),
  pollen: z.boolean().default(true),
  grain: z.boolean().default(true),
  halo: z.boolean().default(true),
});

export const CreateBouquetSchema = z.object({
  title: z.string().trim().max(80).optional().default("Untitled Nocturne"),
  recipientName: z.string().trim().min(1, "Recipient name is required").max(60),
  senderName: z.string().trim().max(60).optional().default(""),
  message: z.string().trim().min(1, "Write a short dedication message").max(400),
  cardTheme: z.enum(CARD_THEMES).default("obsidian"),
  wrapperStyle: z.enum(WRAPPER_STYLES).default("organza"),
  backdropPreset: z.enum(BACKDROP_PRESETS).default("void"),
  animationMode: z.enum(ANIMATION_MODES).default("sway"),
  animationIntensity: z.enum(ANIMATION_INTENSITIES).default("balanced"),
  atmosphere: AtmosphereSchema.default({
    fog: true,
    pollen: true,
    grain: true,
    halo: true,
  }),
  stems: z
    .array(PlacedStemSchema)
    .min(1, "Add at least one stem to your bouquet")
    .max(24, "Maximum 24 stems per bouquet"),
  isPublic: z.boolean().default(true),
});

export const UpdateBouquetSchema = CreateBouquetSchema.partial();

export interface PublicBouquetDTO {
  id: string;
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
  isPublic: boolean;
  isFeatured: boolean;
  viewCount: number;
  heartCount: number;
  createdAt: string;
  updatedAt: string;
  isOwner?: boolean;
  hasHearted?: boolean;
}
