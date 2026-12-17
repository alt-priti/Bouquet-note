"use client";

import React from "react";
import type { AtmosphereConfig, BackdropPreset } from "@/lib/bouquet-types";
import { BACKDROP_META } from "@/lib/flowers";

interface LiminalAtmosphereProps {
  backdrop: BackdropPreset;
  atmosphere?: AtmosphereConfig;
  compact?: boolean;
  className?: string;
}

// Deterministic particle specs so SSR and client hydration always match 100%
const MOTES = Array.from({ length: 18 }, (_, i) => {
  const seed = (i * 37 + 13) % 100;
  return {
    id: i,
    left: `${(i * 19.3 + 7) % 94}%`,
    bottom: `${(i * 13.7 + 4) % 86}%`,
    size: i % 4 === 0 ? 3 : i % 3 === 0 ? 2 : 1.5,
    duration: `${9 + (seed % 9)}s`,
    delay: `${-((i * 1.4) % 11).toFixed(1)}s`,
    dx: `${(i % 2 === 0 ? 1 : -1) * (8 + (seed % 18))}px`,
    opacity: i % 3 === 0 ? 0.55 : 0.3,
  };
});

export function LiminalAtmosphere({
  backdrop,
  atmosphere = { fog: true, pollen: true, grain: true, halo: true },
  compact = false,
  className = "",
}: LiminalAtmosphereProps) {
  const meta = BACKDROP_META[backdrop] ?? BACKDROP_META.void;
  const visibleMotes = compact ? MOTES.slice(0, 7) : MOTES;

  return (
    <div
      className={`pointer-events-none absolute inset-0 overflow-hidden bg-[#000000] ${className}`}
      aria-hidden="true"
    >
      {/* Base directional liminal glow aura */}
      <div
        className="absolute inset-0 transition-all duration-700"
        style={{ background: meta.overlayStyle }}
      />

      {/* Slowly drifting secondary atmospheric mist */}
      {atmosphere.fog && (
        <>
          <div
            className="animate-liminal-fog absolute -inset-[18%]"
            style={{
              background:
                backdrop === "rose-mist"
                  ? "radial-gradient(circle at 38% 58%, rgba(200,162,176,0.11) 0%, transparent 52%), radial-gradient(circle at 68% 36%, rgba(160,120,140,0.08) 0%, transparent 48%)"
                  : backdrop === "midnight-halo"
                    ? "radial-gradient(circle at 35% 45%, rgba(120,140,200,0.12) 0%, transparent 52%), radial-gradient(circle at 70% 62%, rgba(90,108,158,0.07) 0%, transparent 46%)"
                    : backdrop === "silver-eclipse"
                      ? "radial-gradient(circle at 46% 42%, rgba(230,221,208,0.11) 0%, transparent 50%), radial-gradient(circle at 66% 64%, rgba(212,175,55,0.06) 0%, transparent 46%)"
                      : "radial-gradient(circle at 42% 62%, rgba(220,218,212,0.075) 0%, transparent 50%), radial-gradient(circle at 64% 38%, rgba(180,180,186,0.05) 0%, transparent 48%)",
            }}
          />
          <div
            className="absolute inset-x-0 bottom-0 h-1/3"
            style={{
              background:
                "linear-gradient(to top, rgba(0,0,0,0.92) 0%, rgba(0,0,0,0.35) 55%, transparent 100%)",
            }}
          />
        </>
      )}

      {/* Subtle architectural liminal halo ring & crosshairs */}
      {atmosphere.halo && (
        <div className="absolute inset-0 flex items-center justify-center">
          <svg
            viewBox="0 0 600 600"
            className={`${
              compact ? "h-[92%] w-[92%] opacity-[0.14]" : "h-[86%] w-[86%] opacity-[0.18]"
            } animate-halo-spin text-[#E6DDD0]`}
            fill="none"
          >
            <circle
              cx="300"
              cy="300"
              r="210"
              stroke="currentColor"
              strokeWidth="0.6"
              strokeDasharray="3 9"
            />
            <circle
              cx="300"
              cy="300"
              r="254"
              stroke="currentColor"
              strokeWidth="0.45"
              opacity="0.5"
            />
            <circle cx="300" cy="90" r="2.2" fill="currentColor" opacity="0.65" />
            <circle cx="482" cy="405" r="1.5" fill="currentColor" opacity="0.45" />
            <circle cx="118" cy="405" r="1.8" fill="currentColor" opacity="0.5" />
          </svg>
          {!compact && (
            <div className="absolute inset-0 flex items-center justify-center opacity-[0.07]">
              <div className="h-[72%] w-px bg-gradient-to-b from-transparent via-[#F4F2EE] to-transparent" />
              <div className="absolute h-px w-[72%] bg-gradient-to-r from-transparent via-[#F4F2EE] to-transparent" />
            </div>
          )}
        </div>
      )}

      {/* Rising luminous dust / pollen motes */}
      {atmosphere.pollen && (
        <div className="absolute inset-0">
          {visibleMotes.map((m) => (
            <span
              key={m.id}
              className="animate-mote absolute rounded-full bg-[#EFEAE1]"
              style={
                {
                  left: m.left,
                  bottom: m.bottom,
                  width: `${m.size}px`,
                  height: `${m.size}px`,
                  boxShadow: "0 0 8px rgba(230,221,208,0.65)",
                  "--mote-dur": m.duration,
                  "--mote-delay": m.delay,
                  "--mote-dx": m.dx,
                  "--mote-op": String(m.opacity),
                } as React.CSSProperties
              }
            />
          ))}
        </div>
      )}

      {/* Delicate edge vignette grounding everything in pure obsidian black */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 80% 78% at 50% 48%, transparent 50%, rgba(0,0,0,0.72) 86%, #000000 100%)",
        }}
      />

      {/* Analog film grain texture */}
      {atmosphere.grain && <div className="liminal-grain absolute inset-0" />}
    </div>
  );
}
