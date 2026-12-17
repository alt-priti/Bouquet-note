"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ANIMATION_MODES, type AnimationMode } from "@/lib/bouquet-types";
import { ANIMATION_MODE_META } from "@/lib/flowers";

const MODE_SPECIMEN_IMG: Record<AnimationMode, string> = {
  sway: "/images/stems/stem-white-rose.png",
  bloom: "/images/stems/stem-blush-peony.png",
  drift: "/images/stems/stem-white-tulip.png",
  pulse: "/images/stems/stem-black-calla.png",
  orbit: "/images/stems/stem-blue-delphinium.png",
};

export function MotionPreviewStrip() {
  const [activeMode, setActiveMode] = useState<AnimationMode>("sway");

  return (
    <section className="mx-auto max-w-[1400px] px-5 py-20 md:px-8 md:py-28">
      <div className="mb-12 flex flex-col items-start justify-between gap-4 border-b border-white/[0.08] pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono text-[11px] tracking-[0.2em] uppercase text-[#A8A39B]">
            01 — Motion Signatures
          </p>
          <h2 className="mt-2 font-serif text-3xl font-light tracking-[-0.01em] text-[#F4F2EE] md:text-5xl">
            Every flower keeps its own rhythm.
          </h2>
        </div>
        <p className="max-w-sm text-sm leading-relaxed text-[#A8A39B]">
          Choose from five subtle ambient choreographies when composing your bouquet — from gentle breeze to celestial orbit.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {ANIMATION_MODES.map((mode) => {
          const meta = ANIMATION_MODE_META[mode];
          const isActive = activeMode === mode;

          return (
            <div
              key={mode}
              onMouseEnter={() => setActiveMode(mode)}
              onClick={() => setActiveMode(mode)}
              className={`group relative flex cursor-pointer flex-col overflow-hidden rounded-2xl border bg-[#050507] p-5 transition-all duration-500 ${
                isActive
                  ? "border-[#E6DDD0]/45 shadow-[0_0_40px_rgba(230,221,208,0.08)]"
                  : "border-white/[0.1] hover:border-white/25"
              }`}
            >
              {/* Soft internal radial backlight */}
              <div
                className="pointer-events-none absolute inset-0 transition-opacity duration-500"
                style={{
                  background:
                    "radial-gradient(circle at 50% 42%, rgba(230,221,208,0.11) 0%, transparent 64%)",
                  opacity: isActive ? 1 : 0.35,
                }}
              />

              {/* Live Animated Botanical Specimen */}
              <div className="relative flex h-56 items-center justify-center overflow-hidden">
                <div
                  className={`h-48 w-36 flora-anim-${mode}`}
                  style={
                    {
                      "--anim-dur": `${meta.durationBase}s`,
                      "--anim-delay": "0s",
                      "--anim-amp": isActive ? "1.2" : "0.85",
                    } as React.CSSProperties
                  }
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={MODE_SPECIMEN_IMG[mode]}
                    alt={meta.label}
                    className="h-full w-full object-contain object-center drop-shadow-[0_12px_22px_rgba(0,0,0,0.85)]"
                  />
                </div>
              </div>

              <div className="relative mt-3 border-t border-white/[0.08] pt-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[10px] tracking-[0.14em] uppercase text-[#E6DDD0]/80">
                    {meta.subtitle}
                  </span>
                  <span
                    className={`h-1.5 w-1.5 rounded-full transition-colors ${
                      isActive ? "bg-[#E6DDD0]" : "bg-white/20"
                    }`}
                  />
                </div>
                <h3 className="mt-1 font-serif text-[22px] font-light text-[#F4F2EE]">
                  {meta.label}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#A8A39B]">
                  {meta.description}
                </p>

                <Link
                  href={`/studio?mode=${mode}`}
                  className="mt-4 inline-flex items-center gap-1.5 text-[11px] font-medium tracking-[0.1em] uppercase text-[#E6DDD0]/85 transition-colors hover:text-[#F4F2EE]"
                >
                  <span>Use this motion</span>
                  <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
