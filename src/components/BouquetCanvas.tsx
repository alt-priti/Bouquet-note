"use client";

import React, { useRef, useState } from "react";
import type {
  AnimationIntensity,
  AnimationMode,
  AtmosphereConfig,
  BackdropPreset,
  PlacedStem,
  WrapperStyle,
} from "@/lib/bouquet-types";
import {
  ANIMATION_MODE_META,
  FLOWER_MAP,
  INTENSITY_MULTIPLIERS,
} from "@/lib/flowers";
import { LiminalAtmosphere } from "./LiminalAtmosphere";
import { BouquetWrapperGraphic } from "./BouquetWrapperGraphic";

interface BouquetCanvasProps {
  stems: PlacedStem[];
  animationMode: AnimationMode;
  animationIntensity: AnimationIntensity;
  wrapperStyle: WrapperStyle;
  backdropPreset: BackdropPreset;
  atmosphere?: AtmosphereConfig;
  paused?: boolean;
  interactive?: boolean;
  compact?: boolean;
  revealed?: boolean;
  selectedStemId?: string | null;
  onSelectStem?: (id: string | null) => void;
  onMoveStem?: (id: string, x: number, y: number) => void;
  className?: string;
}

export function BouquetCanvas({
  stems,
  animationMode,
  animationIntensity,
  wrapperStyle,
  backdropPreset,
  atmosphere = { fog: true, pollen: true, grain: true, halo: true },
  paused = false,
  interactive = false,
  compact = false,
  revealed = true,
  selectedStemId = null,
  onSelectStem,
  onMoveStem,
  className = "",
}: BouquetCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef<{
    id: string;
    startClientX: number;
    startClientY: number;
    origX: number;
    origY: number;
  } | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const modeMeta = ANIMATION_MODE_META[animationMode] ?? ANIMATION_MODE_META.sway;
  const intensity =
    INTENSITY_MULTIPLIERS[animationIntensity] ?? INTENSITY_MULTIPLIERS.balanced;

  const handlePointerDown = (
    e: React.PointerEvent<HTMLDivElement>,
    stem: PlacedStem
  ) => {
    if (!interactive) return;
    e.stopPropagation();
    onSelectStem?.(stem.id);
    if (!onMoveStem) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    draggingRef.current = {
      id: stem.id,
      startClientX: e.clientX,
      startClientY: e.clientY,
      origX: stem.x,
      origY: stem.y,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = draggingRef.current;
    const rect = containerRef.current?.getBoundingClientRect();
    if (!drag || !rect || !onMoveStem) return;
    const dxPct = ((e.clientX - drag.startClientX) / rect.width) * 100;
    const dyPct = ((e.clientY - drag.startClientY) / rect.height) * 100;
    const nextX = Math.max(8, Math.min(92, drag.origX + dxPct));
    const nextY = Math.max(24, Math.min(92, drag.origY + dyPct));
    onMoveStem(drag.id, Number(nextX.toFixed(1)), Number(nextY.toFixed(1)));
  };

  const handlePointerUp = () => {
    draggingRef.current = null;
  };

  const sortedStems = [...stems].sort((a, b) => a.zIndex - b.zIndex);

  return (
    <div
      ref={containerRef}
      onClick={() => interactive && onSelectStem?.(null)}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      className={`relative select-none overflow-hidden bg-[#000000] ${className}`}
    >
      {/* Liminal Void Backdrop & Atmospheric Graphics */}
      <LiminalAtmosphere
        backdrop={backdropPreset}
        atmosphere={atmosphere}
        compact={compact}
      />

      {/* Subtle bouquet glow anchor behind blossoms */}
      <div
        className="pointer-events-none absolute left-1/2 top-[44%] -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl transition-opacity duration-1000"
        style={{
          width: compact ? "58%" : "50%",
          height: compact ? "52%" : "44%",
          background:
            backdropPreset === "rose-mist"
              ? "rgba(200,162,176,0.16)"
              : backdropPreset === "midnight-halo"
                ? "rgba(130,148,205,0.16)"
                : backdropPreset === "silver-eclipse"
                  ? "rgba(212,175,55,0.12)"
                  : "rgba(230,221,208,0.10)",
          opacity: revealed ? 1 : 0,
        }}
        aria-hidden="true"
      />

      {/* Bouquet Stems Layer */}
      <div className="relative h-full w-full">
        {sortedStems.map((stem, idx) => {
          const spec = FLOWER_MAP[stem.flowerId];
          if (!spec) return null;

          const isSelected = interactive && selectedStemId === stem.id;
          const isHovered = !interactive && hoveredId === stem.id;

          // Slightly vary duration per stem for organic un-synchronized life
          const dur = (
            modeMeta.durationBase *
            intensity.speed *
            (0.9 + ((idx % 4) * 0.08))
          ).toFixed(2);
          const delay = (-(stem.phaseOffset * modeMeta.durationBase)).toFixed(2);
          const baseHeightPct = compact ? 54 : 52;
          const finalHeightPct = baseHeightPct * spec.bloomHeight * stem.scale;

          return (
            <div
              key={stem.id}
              onPointerDown={(e) => handlePointerDown(e, stem)}
              onMouseEnter={() => !interactive && setHoveredId(stem.id)}
              onMouseLeave={() => !interactive && setHoveredId(null)}
              style={{
                left: `${stem.x}%`,
                top: `${stem.y}%`,
                height: `${finalHeightPct}%`,
                zIndex: isSelected ? 80 : stem.zIndex,
                transform: `translate(-50%, -82%) rotate(${stem.rotation}deg) scaleX(${
                  stem.flipX ? -1 : 1
                })`,
                transitionProperty: interactive ? "box-shadow, opacity" : "transform, opacity, filter",
                transitionDuration: revealed ? "1100ms" : "400ms",
                transitionTimingFunction: "cubic-bezier(0.22, 1, 0.36, 1)",
                transitionDelay: revealed && !interactive ? `${idx * 75}ms` : "0ms",
                opacity: revealed ? 1 : 0,
              }}
              className={`absolute aspect-[2/3] origin-[50%_86%] ${
                interactive
                  ? "cursor-grab touch-none active:cursor-grabbing"
                  : "cursor-default"
              }`}
            >
              {/* Inner wrapper executes the continuous selected keyframe animation */}
              <div
                className={`h-full w-full flora-anim-${animationMode} ${
                  paused ? "flora-paused" : ""
                }`}
                style={
                  {
                    "--anim-dur": `${dur}s`,
                    "--anim-delay": `${delay}s`,
                    "--anim-amp": String(intensity.amp),
                  } as React.CSSProperties
                }
              >
                {/* Hover/selection responsive bloom lift */}
                <div
                  className={`relative h-full w-full transition-transform duration-500 ease-out ${
                    isHovered ? "-translate-y-2 scale-[1.06]" : ""
                  } ${
                    isSelected
                      ? "rounded-xl ring-1 ring-[#E6DDD0]/60 ring-offset-0"
                      : ""
                  }`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={spec.imageSrc}
                    alt={spec.name}
                    draggable={false}
                    className="h-full w-full object-contain object-bottom drop-shadow-[0_12px_28px_rgba(0,0,0,0.75)]"
                    style={{
                      filter: spec.filterCss
                        ? `${spec.filterCss}`
                        : undefined,
                    }}
                  />
                  {isSelected && (
                    <span className="pointer-events-none absolute -top-1 left-1/2 -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-full border border-[#E6DDD0]/40 bg-[#0A0A0C]/90 px-2 py-0.5 font-mono text-[9px] tracking-[0.08em] uppercase text-[#E6DDD0]">
                      {spec.name}
                    </span>
                  )}
                </div>
              </div>
            </div>
          );
        })}

        {/* Bottom fading veil around stem bases for painterly float into void */}
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[16%]"
          style={{
            background:
              "linear-gradient(to top, #000000 12%, rgba(0,0,0,0.55) 55%, transparent 100%)",
            zIndex: 52,
          }}
          aria-hidden="true"
        />

        {/* Delicate translucent wrap / silk ribbon base */}
        <div
          className="transition-opacity duration-1000"
          style={{ opacity: revealed ? 1 : 0 }}
        >
          <BouquetWrapperGraphic style={wrapperStyle} compact={compact} />
        </div>
      </div>

      {/* Empty canvas poetic whisper */}
      {stems.length === 0 && (
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
          <p className="font-serif text-2xl font-light italic text-[#F4F2EE]/75">
            The canvas waits in silence.
          </p>
          <p className="mt-2 max-w-xs text-xs tracking-wide text-[#A8A39B]">
            Select botanical specimens from the left library to begin your bouquet.
          </p>
        </div>
      )}
    </div>
  );
}
