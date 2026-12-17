import type { BouquetRow } from "@/db/schema";
import type {
  AnimationIntensity,
  AnimationMode,
  AtmosphereConfig,
  BackdropPreset,
  CardTheme,
  PublicBouquetDTO,
  WrapperStyle,
} from "./bouquet-types";

export function toPublicBouquetDTO(
  row: BouquetRow,
  options?: { viewerTokenHash?: string | null; hasHearted?: boolean }
): PublicBouquetDTO {
  const viewerHash = options?.viewerTokenHash ?? null;
  const isOwner = Boolean(
    viewerHash && row.creatorTokenHash && viewerHash === row.creatorTokenHash
  );

  const atmosphere: AtmosphereConfig = {
    fog: row.atmosphereJson?.fog ?? true,
    pollen: row.atmosphereJson?.pollen ?? true,
    grain: row.atmosphereJson?.grain ?? true,
    halo: row.atmosphereJson?.halo ?? true,
  };

  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    recipientName: row.recipientName,
    senderName: row.senderName,
    message: row.message,
    cardTheme: (row.cardTheme as CardTheme) || "obsidian",
    wrapperStyle: (row.wrapperStyle as WrapperStyle) || "organza",
    backdropPreset: (row.backdropPreset as BackdropPreset) || "void",
    animationMode: (row.animationMode as AnimationMode) || "sway",
    animationIntensity:
      (row.animationIntensity as AnimationIntensity) || "balanced",
    atmosphere,
    stems: Array.isArray(row.stemsJson) ? row.stemsJson : [],
    isPublic: row.isPublic,
    isFeatured: row.isFeatured,
    viewCount: row.viewCount,
    heartCount: row.heartCount,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
    isOwner,
    hasHearted: options?.hasHearted ?? false,
  };
}
