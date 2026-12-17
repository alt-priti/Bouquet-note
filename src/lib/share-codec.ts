import { z } from "zod";
import {
  ANIMATION_INTENSITIES,
  ANIMATION_MODES,
  AtmosphereSchema,
  BACKDROP_PRESETS,
  CARD_THEMES,
  PlacedStemSchema,
  WRAPPER_STYLES,
  type PublicBouquetDTO,
} from "./bouquet-types";

/**
 * Frontend-only share links encode the entire bouquet payload into a
 * base64url string carried in the URL hash (#). The hash is never sent to
 * any server, so recipient links work on a fully static deployment with no
 * database at all.
 */

export const SharePayloadSchema = z.object({
  v: z.literal(1),
  slug: z.string().min(3).max(64),
  title: z.string().max(80).default("Untitled Nocturne"),
  recipientName: z.string().max(60),
  senderName: z.string().max(60).default(""),
  message: z.string().max(400),
  cardTheme: z.enum(CARD_THEMES),
  wrapperStyle: z.enum(WRAPPER_STYLES),
  backdropPreset: z.enum(BACKDROP_PRESETS),
  animationMode: z.enum(ANIMATION_MODES),
  animationIntensity: z.enum(ANIMATION_INTENSITIES),
  atmosphere: AtmosphereSchema,
  stems: z.array(PlacedStemSchema).min(1).max(24),
  createdAt: z.string().max(40),
});

export type SharePayload = z.infer<typeof SharePayloadSchema>;

export function dtoToSharePayload(dto: PublicBouquetDTO): SharePayload {
  return {
    v: 1,
    slug: dto.slug,
    title: dto.title,
    recipientName: dto.recipientName,
    senderName: dto.senderName,
    message: dto.message,
    cardTheme: dto.cardTheme,
    wrapperStyle: dto.wrapperStyle,
    backdropPreset: dto.backdropPreset,
    animationMode: dto.animationMode,
    animationIntensity: dto.animationIntensity,
    atmosphere: dto.atmosphere,
    stems: dto.stems,
    createdAt: dto.createdAt,
  };
}

export function sharePayloadToDTO(payload: SharePayload): PublicBouquetDTO {
  return {
    id: `local-${payload.slug}`,
    slug: payload.slug,
    title: payload.title,
    recipientName: payload.recipientName,
    senderName: payload.senderName,
    message: payload.message,
    cardTheme: payload.cardTheme,
    wrapperStyle: payload.wrapperStyle,
    backdropPreset: payload.backdropPreset,
    animationMode: payload.animationMode,
    animationIntensity: payload.animationIntensity,
    atmosphere: payload.atmosphere,
    stems: payload.stems,
    isPublic: false,
    isFeatured: false,
    viewCount: 0,
    heartCount: 0,
    createdAt: payload.createdAt,
    updatedAt: payload.createdAt,
    isOwner: false,
    hasHearted: false,
  };
}

export function encodeShareData(payload: SharePayload): string {
  const json = JSON.stringify(payload);
  const bytes = new TextEncoder().encode(json);
  let binary = "";
  bytes.forEach((b) => {
    binary += String.fromCharCode(b);
  });
  return btoa(binary)
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

export function decodeShareData(encoded: string): SharePayload | null {
  try {
    const base64 = encoded.replace(/-/g, "+").replace(/_/g, "/");
    const padded =
      base64 + "=".repeat((4 - (base64.length % 4)) % 4);
    const binary = atob(padded);
    const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
    const json = new TextDecoder().decode(bytes);
    const parsed = SharePayloadSchema.safeParse(JSON.parse(json));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

export function buildLocalSharePath(dto: PublicBouquetDTO): string {
  return `/b/local#${encodeShareData(dtoToSharePayload(dto))}`;
}
