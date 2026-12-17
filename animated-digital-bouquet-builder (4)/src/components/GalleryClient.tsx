"use client";

import React, { useEffect, useState } from "react";
import { Loader2, Search, X } from "lucide-react";
import {
  ANIMATION_MODES,
  BACKDROP_PRESETS,
  type AnimationMode,
  type BackdropPreset,
  type PublicBouquetDTO,
} from "@/lib/bouquet-types";
import { ANIMATION_MODE_META, BACKDROP_META } from "@/lib/flowers";
import { BouquetCard } from "./BouquetCard";

interface GalleryClientProps {
  initialBouquets: PublicBouquetDTO[];
}

export function GalleryClient({ initialBouquets }: GalleryClientProps) {
  const [items, setItems] = useState<PublicBouquetDTO[]>(initialBouquets);
  const [mode, setMode] = useState<"all" | AnimationMode>("all");
  const [backdrop, setBackdrop] = useState<"all" | BackdropPreset>("all");
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (mode !== "all") params.set("mode", mode);
        if (backdrop !== "all") params.set("backdrop", backdrop);
        if (query.trim()) params.set("q", query.trim());

        const res = await fetch(`/api/bouquets?${params.toString()}`, {
          signal: controller.signal,
        });
        if (res.ok) {
          const data = await res.json();
          setItems(data.bouquets ?? []);
        }
      } catch {
        // Ignore aborted fetch
      } finally {
        setLoading(false);
      }
    }, 180);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [mode, backdrop, query]);

  const hasFilters = mode !== "all" || backdrop !== "all" || query.trim() !== "";

  return (
    <div className="mx-auto max-w-[1400px] px-5 py-12 md:px-8 md:py-16">
      <header className="mb-10 flex flex-col items-start justify-between gap-6 border-b border-white/[0.08] pb-8 md:flex-row md:items-end">
        <div>
          <p className="font-mono text-[10px] tracking-[0.22em] uppercase text-[#A8A39B]">
            Liminal Inspiration Archive
          </p>
          <h1 className="mt-2 font-serif text-4xl font-light tracking-[-0.015em] text-[#F4F2EE] md:text-5xl">
            Curated Gallery
          </h1>
          <p className="mt-2 max-w-md text-sm text-[#A8A39B]">
            Browse living animated bouquets shared publicly. Open any arrangement to experience its seal ritual, or remix it directly in the studio.
          </p>
        </div>

        <div className="relative w-full md:w-72">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A8A39B]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search recipient, title, or note..."
            className="w-full rounded-full border border-white/15 bg-[#070709] py-2.5 pl-10 pr-4 text-xs text-[#F4F2EE] placeholder:text-[#A8A39B]/60 focus:border-[#E6DDD0]/50 focus:outline-none"
          />
        </div>
      </header>

      {/* Filter Bar */}
      <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 font-mono text-[10px] tracking-[0.14em] uppercase text-[#A8A39B]">
            Motion:
          </span>
          <button
            type="button"
            onClick={() => setMode("all")}
            className={`rounded-full px-3.5 py-1.5 text-[11px] tracking-[0.06em] uppercase transition-colors ${
              mode === "all"
                ? "bg-[#E6DDD0] text-[#050506]"
                : "border border-white/12 bg-[#070709] text-[#A8A39B] hover:border-white/30 hover:text-[#F4F2EE]"
            }`}
          >
            All
          </button>
          {ANIMATION_MODES.map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMode(m)}
              className={`rounded-full px-3.5 py-1.5 text-[11px] tracking-[0.06em] uppercase transition-colors ${
                mode === m
                  ? "bg-[#E6DDD0] text-[#050506]"
                  : "border border-white/12 bg-[#070709] text-[#A8A39B] hover:border-white/30 hover:text-[#F4F2EE]"
              }`}
            >
              {ANIMATION_MODE_META[m].label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-[10px] tracking-[0.14em] uppercase text-[#A8A39B]">
            Aura:
          </span>
          <button
            type="button"
            onClick={() => setBackdrop("all")}
            className={`rounded-full px-3 py-1 text-[10px] tracking-[0.08em] uppercase transition-colors ${
              backdrop === "all"
                ? "border border-[#E6DDD0]/60 bg-white/[0.08] text-[#F4F2EE]"
                : "border border-white/12 text-[#A8A39B] hover:text-[#F4F2EE]"
            }`}
          >
            Any
          </button>
          {BACKDROP_PRESETS.map((bp) => (
            <button
              key={bp}
              type="button"
              title={BACKDROP_META[bp].label}
              onClick={() => setBackdrop(bp)}
              className={`flex h-6 w-6 items-center justify-center rounded-full border transition-transform ${
                backdrop === bp
                  ? "scale-110 border-[#E6DDD0]"
                  : "border-white/20 hover:scale-105"
              }`}
              style={{ backgroundColor: BACKDROP_META[bp].swatch }}
            />
          ))}

          {hasFilters && (
            <button
              type="button"
              onClick={() => {
                setMode("all");
                setBackdrop("all");
                setQuery("");
              }}
              className="ml-1 inline-flex items-center gap-1 rounded-full border border-white/12 px-2.5 py-1 text-[10px] uppercase tracking-[0.08em] text-[#A8A39B] hover:border-white/30 hover:text-[#F4F2EE]"
            >
              <X className="h-3 w-3" />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>

      {/* Results Grid */}
      {loading && items.length === 0 ? (
        <div className="flex min-h-[320px] items-center justify-center">
          <Loader2 className="h-5 w-5 animate-spin text-[#E6DDD0]" />
        </div>
      ) : items.length > 0 ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {items.map((bouquet) => (
            <BouquetCard key={bouquet.id} bouquet={bouquet} />
          ))}
        </div>
      ) : (
        <div className="flex min-h-[300px] flex-col items-center justify-center rounded-2xl border border-white/10 bg-[#070709] p-10 text-center">
          <p className="font-serif text-2xl font-light italic text-[#F4F2EE]/80">
            No bouquets found in this quiet corner.
          </p>
          <p className="mt-2 text-xs text-[#A8A39B]">
            Try clearing your search or selecting a different motion signature.
          </p>
        </div>
      )}
    </div>
  );
}
