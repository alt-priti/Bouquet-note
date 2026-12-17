"use client";

import React from "react";
import Link from "next/link";
import { Eye, Heart, Sparkles, Trash2 } from "lucide-react";
import type { PublicBouquetDTO } from "@/lib/bouquet-types";
import { ANIMATION_MODE_META, BACKDROP_META } from "@/lib/flowers";
import { BouquetCanvas } from "./BouquetCanvas";

interface BouquetCardProps {
  bouquet: PublicBouquetDTO;
  showOwnerActions?: boolean;
  onDelete?: (slug: string) => void;
  deleting?: boolean;
  /** Overrides for local (frontend-only) bouquets whose data lives in the URL. */
  viewHref?: string;
  remixHref?: string;
}

export function BouquetCard({
  bouquet,
  showOwnerActions = false,
  onDelete,
  deleting = false,
  viewHref,
  remixHref,
}: BouquetCardProps) {
  const modeMeta =
    ANIMATION_MODE_META[bouquet.animationMode] ?? ANIMATION_MODE_META.sway;
  const backdropMeta =
    BACKDROP_META[bouquet.backdropPreset] ?? BACKDROP_META.void;
  const href = viewHref ?? `/b/${bouquet.slug}`;
  const remix = remixHref ?? `/studio?remix=${bouquet.slug}`;

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-2xl border border-white/[0.11] bg-[#070709] transition-all duration-500 hover:border-white/30">
      {/* Live Mini Animated Bouquet Preview */}
      <Link
        href={href}
        className="relative block aspect-[4/5] w-full overflow-hidden bg-[#000000]"
      >
        <BouquetCanvas
          stems={bouquet.stems}
          animationMode={bouquet.animationMode}
          animationIntensity={bouquet.animationIntensity}
          wrapperStyle={bouquet.wrapperStyle}
          backdropPreset={bouquet.backdropPreset}
          atmosphere={bouquet.atmosphere}
          compact
          className="h-full w-full transition-transform duration-700 group-hover:scale-[1.03]"
        />

        {/* Top pills */}
        <div className="pointer-events-none absolute inset-x-3 top-3 z-20 flex items-center justify-between gap-2">
          <span className="rounded-full border border-white/15 bg-black/55 px-2.5 py-1 font-mono text-[10px] tracking-[0.12em] uppercase text-[#E6DDD0] backdrop-blur-md">
            {modeMeta.label}
          </span>
          <span className="flex items-center gap-1.5 rounded-full border border-white/12 bg-black/55 px-2.5 py-1 font-mono text-[10px] text-[#A8A39B] backdrop-blur-md">
            <span
              className="h-1.5 w-1.5 rounded-full"
              style={{ backgroundColor: backdropMeta.swatch }}
            />
            {bouquet.stems.length}
          </span>
        </div>

        {/* Bottom message whisper fade */}
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 z-20 p-4 pt-12"
          style={{
            background:
              "linear-gradient(to top, rgba(7,7,9,0.96) 28%, rgba(7,7,9,0.5) 68%, transparent 100%)",
          }}
        >
          <p className="line-clamp-2 font-serif text-[16px] font-light italic leading-snug text-[#F4F2EE]/90">
            “{bouquet.message}”
          </p>
        </div>
      </Link>

      {/* Meta Footer */}
      <div className="flex flex-1 flex-col justify-between gap-3 border-t border-white/[0.08] p-4">
        <div className="min-w-0">
          <Link href={href} className="block">
            <h3 className="truncate font-serif text-[21px] font-light text-[#F4F2EE] transition-colors group-hover:text-[#E6DDD0]">
              {bouquet.title || `For ${bouquet.recipientName}`}
            </h3>
          </Link>
          <p className="mt-0.5 truncate font-mono text-[11px] tracking-[0.06em] text-[#A8A39B]">
            For {bouquet.recipientName}
            {bouquet.senderName ? ` · from ${bouquet.senderName}` : ""}
          </p>
        </div>

        <div className="flex items-center justify-between gap-2 pt-1">
          <div className="flex items-center gap-3 font-mono text-[11px] text-[#A8A39B]">
            <span className="inline-flex items-center gap-1 tabular-nums">
              <Heart className="h-3.5 w-3.5 text-[#C8A2B0]" />
              {bouquet.heartCount}
            </span>
            <span className="inline-flex items-center gap-1 tabular-nums">
              <Eye className="h-3.5 w-3.5 text-[#A8A39B]/75" />
              {bouquet.viewCount}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <Link
              href={remix}
              className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/[0.04] px-2.5 py-1 text-[10px] tracking-[0.1em] uppercase text-[#E6DDD0] transition-colors hover:border-[#E6DDD0]/50 hover:bg-white/[0.1]"
            >
              <Sparkles className="h-2.5 w-2.5" />
              <span>Remix</span>
            </Link>

            {showOwnerActions && onDelete && (
              <button
                type="button"
                disabled={deleting}
                onClick={() => onDelete(bouquet.slug)}
                aria-label="Delete bouquet"
                className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-white/12 text-[#A8A39B] transition-colors hover:border-rose-400/50 hover:text-rose-300 disabled:opacity-40"
              >
                <Trash2 className="h-3 w-3" />
              </button>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
