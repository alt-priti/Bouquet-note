"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Check,
  Copy,
  Heart,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import {
  ANIMATION_MODES,
  type AnimationMode,
  type PublicBouquetDTO,
} from "@/lib/bouquet-types";
import { ANIMATION_MODE_META } from "@/lib/flowers";
import { BouquetCanvas } from "./BouquetCanvas";
import { DedicationCard } from "./DedicationCard";
import { LiminalAtmosphere } from "./LiminalAtmosphere";
import { NocturneLogo } from "./Navbar";
import { getLocalHearted, setLocalHearted } from "@/lib/local-bouquets";

interface RecipientSanctuaryProps {
  initialBouquet: PublicBouquetDTO;
  initialHearted: boolean;
  /** When true, the bouquet lives entirely in the share link — no API calls. */
  localOnly?: boolean;
}

export function RecipientSanctuary({
  initialBouquet,
  initialHearted,
  localOnly = false,
}: RecipientSanctuaryProps) {
  const [bouquet, setBouquet] = useState<PublicBouquetDTO>(initialBouquet);
  const [opened, setOpened] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const [paused, setPaused] = useState(false);
  const [viewMode, setViewMode] = useState<AnimationMode>(
    initialBouquet.animationMode
  );
  const [hasHearted, setHasHearted] = useState(initialHearted);
  const [heartCount, setHeartCount] = useState(initialBouquet.heartCount);
  const [heartBusy, setHeartBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const [showMotionBar, setShowMotionBar] = useState(false);

  // Record view count once on mount (server-persisted bouquets only)
  useEffect(() => {
    if (localOnly) return;
    fetch(`/api/bouquets/${encodeURIComponent(initialBouquet.slug)}?view=1`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.bouquet) {
          setBouquet(data.bouquet);
          if (typeof data.bouquet.hasHearted === "boolean") {
            setHasHearted(data.bouquet.hasHearted);
          }
          if (typeof data.bouquet.heartCount === "number") {
            setHeartCount(data.bouquet.heartCount);
          }
        }
      })
      .catch(() => {});
  }, [initialBouquet.slug, localOnly]);

  const handleOpen = () => {
    setOpened(true);
    setTimeout(() => setRevealed(true), 80);
  };

  const handleReplay = () => {
    setRevealed(false);
    setTimeout(() => setRevealed(true), 260);
  };

  const handleToggleHeart = async () => {
    if (heartBusy) return;

    // Frontend-only mode: persist the reaction in the browser instead.
    if (localOnly) {
      const next = !getLocalHearted(bouquet.slug);
      setLocalHearted(bouquet.slug, next);
      setHasHearted(next);
      setHeartCount((c) => Math.max(0, c + (next ? 1 : -1)));
      return;
    }

    setHeartBusy(true);
    try {
      const res = await fetch(
        `/api/bouquets/${encodeURIComponent(bouquet.slug)}/react`,
        { method: "POST" }
      );
      if (res.ok) {
        const data = await res.json();
        setHasHearted(Boolean(data.hasHearted));
        setHeartCount(Number(data.heartCount ?? heartCount));
      }
    } finally {
      setHeartBusy(false);
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#000000] text-[#F4F2EE]">
      {/* Subtle top bar */}
      <header className="relative z-40 flex h-16 items-center justify-between px-5 md:px-8">
        <Link
          href="/"
          className="flex items-center gap-2 text-[#F4F2EE]/80 transition-opacity hover:opacity-100"
        >
          <NocturneLogo className="h-4 w-4 text-[#E6DDD0]" />
          <span className="font-serif text-lg font-light tracking-[0.22em] uppercase">
            Nocturne
          </span>
        </Link>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/50 px-3 py-1.5 text-[11px] tracking-[0.08em] uppercase text-[#E6DDD0] backdrop-blur-md transition-colors hover:border-white/40"
          >
            {copied ? (
              <>
                <Check className="h-3 w-3" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-3 w-3" />
                <span>Share</span>
              </>
            )}
          </button>

          <Link
            href="/studio"
            className="hidden items-center gap-1.5 rounded-full border border-[#E6DDD0]/35 bg-[#E6DDD0]/10 px-3.5 py-1.5 text-[11px] tracking-[0.08em] uppercase text-[#F4F2EE] backdrop-blur-md transition-colors hover:bg-[#E6DDD0]/20 sm:inline-flex"
          >
            <Sparkles className="h-3 w-3 text-[#E6DDD0]" />
            <span>Send One</span>
          </Link>
        </div>
      </header>

      {/* INITIAL WAX SEAL UNWRAP RITUAL */}
      {!opened && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#000000] px-6 text-center">
          <LiminalAtmosphere
            backdrop={bouquet.backdropPreset}
            atmosphere={bouquet.atmosphere}
          />
          <div className="relative z-10 flex max-w-md flex-col items-center">
            <p className="font-mono text-[10px] tracking-[0.26em] uppercase text-[#A8A39B]">
              A Liminal Bouquet Awaits
            </p>
            <h1 className="mt-4 font-serif text-5xl font-light tracking-[-0.015em] text-[#F4F2EE] md:text-6xl">
              For{" "}
              <span className="italic text-[#E6DDD0]">
                {bouquet.recipientName}
              </span>
            </h1>
            {bouquet.senderName && (
              <p className="mt-3 font-serif text-lg font-light italic text-[#A8A39B]">
                sealed quietly by {bouquet.senderName}
              </p>
            )}

            <button
              type="button"
              onClick={handleOpen}
              className="animate-seal-pulse group mt-10 flex h-24 w-24 items-center justify-center rounded-full border border-[#E6DDD0]/55 bg-[#0B0B0F]/85 text-[#E6DDD0] backdrop-blur-xl transition-transform duration-500 hover:scale-105 hover:border-[#F4F2EE]"
              aria-label="Open bouquet"
            >
              <NocturneLogo className="h-9 w-9 transition-transform duration-700 group-hover:rotate-45" />
            </button>

            <button
              type="button"
              onClick={handleOpen}
              className="mt-7 font-mono text-[11px] tracking-[0.2em] uppercase text-[#E6DDD0]/90 transition-opacity hover:opacity-100"
            >
              Tap seal to bloom
            </button>
          </div>
        </div>
      )}

      {/* REVEALED SANCTUARY */}
      <main className="relative z-10 mx-auto grid min-h-[calc(100vh-4rem)] w-full max-w-[1320px] grid-cols-1 items-center gap-8 px-5 pb-16 pt-2 lg:grid-cols-12 lg:gap-12 md:px-8">
        {/* Live Full-Height Bouquet Stage */}
        <div className="relative lg:col-span-7">
          <div className="overflow-hidden rounded-3xl border border-white/[0.1] bg-[#000000]">
            <BouquetCanvas
              stems={bouquet.stems}
              animationMode={viewMode}
              animationIntensity={bouquet.animationIntensity}
              wrapperStyle={bouquet.wrapperStyle}
              backdropPreset={bouquet.backdropPreset}
              atmosphere={bouquet.atmosphere}
              paused={paused}
              revealed={revealed}
              className="aspect-[4/5] w-full max-h-[76vh] lg:h-[78vh] lg:aspect-auto"
            />
          </div>

          {/* Discreet Atmospheric Controls */}
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2 lg:justify-start">
            <button
              type="button"
              onClick={handleReplay}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-[#0A0A0C]/80 px-3 py-1.5 text-[11px] text-[#A8A39B] transition-colors hover:border-white/35 hover:text-[#F4F2EE]"
            >
              <RotateCcw className="h-3 w-3" />
              <span>Replay Bloom</span>
            </button>
            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-[#0A0A0C]/80 px-3 py-1.5 text-[11px] text-[#A8A39B] transition-colors hover:border-white/35 hover:text-[#F4F2EE]"
            >
              {paused ? (
                <>
                  <Play className="h-3 w-3 text-[#E6DDD0]" />
                  <span>Resume</span>
                </>
              ) : (
                <>
                  <Pause className="h-3 w-3" />
                  <span>Pause</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => setShowMotionBar((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-[#0A0A0C]/80 px-3 py-1.5 text-[11px] text-[#E6DDD0] transition-colors hover:border-[#E6DDD0]/45"
            >
              <span>Motion: {ANIMATION_MODE_META[viewMode].label}</span>
            </button>
          </div>

          {showMotionBar && (
            <div className="mt-2.5 flex flex-wrap justify-center gap-1.5 lg:justify-start">
              {ANIMATION_MODES.map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setViewMode(m)}
                  className={`rounded-full px-3 py-1 font-mono text-[10px] tracking-[0.08em] uppercase transition-colors ${
                    viewMode === m
                      ? "bg-[#E6DDD0] text-[#050506]"
                      : "border border-white/12 bg-[#070709] text-[#A8A39B] hover:border-white/30"
                  }`}
                >
                  {ANIMATION_MODE_META[m].label}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Poetic Dedication Column */}
        <div
          className={`flex flex-col gap-6 transition-all duration-1000 lg:col-span-5 ${
            revealed ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"
          }`}
        >
          <div>
            <p className="font-mono text-[10px] tracking-[0.22em] uppercase text-[#A8A39B]">
              {bouquet.title || "Nocturne Arrangement"}
            </p>
            <h2 className="mt-2 font-serif text-4xl font-light text-[#F4F2EE] md:text-5xl">
              For{" "}
              <span className="italic text-[#E6DDD0]">
                {bouquet.recipientName}
              </span>
            </h2>
          </div>

          <DedicationCard
            recipientName={bouquet.recipientName}
            senderName={bouquet.senderName}
            message={bouquet.message}
            theme={bouquet.cardTheme}
          />

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleToggleHeart}
              disabled={heartBusy}
              className={`inline-flex items-center gap-2 rounded-full border px-5 py-2.5 text-xs tracking-[0.1em] uppercase transition-all ${
                hasHearted
                  ? "border-[#C8A2B0]/65 bg-[#C8A2B0]/20 text-[#F4E6EC]"
                  : "border-white/18 bg-white/[0.04] text-[#F4F2EE] hover:border-[#C8A2B0]/45"
              }`}
            >
              <Heart
                className={`h-3.5 w-3.5 transition-transform ${
                  hasHearted
                    ? "scale-110 fill-[#C8A2B0] text-[#C8A2B0]"
                    : "text-[#C8A2B0]"
                }`}
              />
              <span className="tabular-nums">{heartCount}</span>
              <span>{hasHearted ? "Held" : "Hold Close"}</span>
            </button>

            <Link
              href={`/studio?remix=${localOnly ? "local:" : ""}${bouquet.slug}`}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-4 py-2.5 text-xs tracking-[0.08em] uppercase text-[#A8A39B] transition-colors hover:border-white/35 hover:text-[#F4F2EE]"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Remix Arrangement</span>
            </Link>
          </div>

          <p className="font-mono text-[10px] tracking-[0.12em] uppercase text-[#A8A39B]/70">
            {bouquet.stems.length} animated botanical stems ·{" "}
            {ANIMATION_MODE_META[bouquet.animationMode].label} ·{" "}
            {bouquet.viewCount} views
          </p>
        </div>
      </main>
    </div>
  );
}
