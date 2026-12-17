"use client";

import React from "react";
import type { WrapperStyle } from "@/lib/bouquet-types";

interface BouquetWrapperGraphicProps {
  style: WrapperStyle;
  compact?: boolean;
}

export function BouquetWrapperGraphic({
  style,
  compact = false,
}: BouquetWrapperGraphicProps) {
  if (style === "bare") {
    return null;
  }

  const sizeClass = compact ? "w-[44%]" : "w-[42%] max-w-[260px]";

  if (style === "newsprint") {
    return (
      <div
        className={`pointer-events-none absolute bottom-[3%] left-1/2 -translate-x-1/2 ${sizeClass}`}
        style={{ zIndex: 55 }}
        aria-hidden="true"
      >
        <svg viewBox="0 0 220 180" className="h-auto w-full opacity-90" fill="none">
          {/* Translucent vellum paper cone */}
          <path
            d="M36 16 L184 16 L132 162 L88 162 Z"
            fill="url(#vellumGrad)"
            stroke="rgba(230,221,208,0.3)"
            strokeWidth="1"
          />
          <path
            d="M52 24 L110 156 L168 24"
            stroke="rgba(255,255,255,0.12)"
            strokeWidth="0.9"
          />
          <path
            d="M84 96 Q110 106 136 96"
            stroke="rgba(230,221,208,0.55)"
            strokeWidth="1.5"
          />
          <defs>
            <linearGradient id="vellumGrad" x1="110" y1="16" x2="110" y2="162" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#DDD5C8" stopOpacity="0.24" />
              <stop offset="48%" stopColor="#B8AFA0" stopOpacity="0.34" />
              <stop offset="100%" stopColor="#141312" stopOpacity="0.88" />
            </linearGradient>
          </defs>
        </svg>
      </div>
    );
  }

  const palette =
    style === "velvet"
      ? {
          main: "#5B2938",
          highlight: "#9F6376",
          stroke: "rgba(200,162,176,0.42)",
          glow: "rgba(159,99,118,0.22)",
        }
      : style === "silk"
        ? {
            main: "#141417",
            highlight: "#545258",
            stroke: "rgba(244,242,238,0.28)",
            glow: "rgba(255,255,255,0.08)",
          }
        : {
            // sheer organza default
            main: "#2F2E34",
            highlight: "#DCD6CC",
            stroke: "rgba(230,221,208,0.34)",
            glow: "rgba(230,221,208,0.16)",
          };

  return (
    <div
      className={`pointer-events-none absolute bottom-[3%] left-1/2 -translate-x-1/2 ${sizeClass}`}
      style={{ zIndex: 55 }}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 220 150"
        className="h-auto w-full"
        fill="none"
        style={{
          filter: `drop-shadow(0 8px 20px ${palette.glow})`,
        }}
      >
        {/* Horizontal binding sash across gathered stems */}
        <path
          d="M72 34 Q110 46 148 34 L144 48 Q110 58 76 48 Z"
          fill={palette.main}
          fillOpacity={style === "organza" ? "0.62" : "0.9"}
          stroke={palette.stroke}
          strokeWidth="0.9"
        />
        {/* Left bow loop */}
        <path
          d="M104 42 C72 20, 38 30, 48 52 C56 68, 86 58, 104 46 Z"
          fill={palette.main}
          fillOpacity={style === "organza" ? "0.42" : "0.85"}
          stroke={palette.stroke}
          strokeWidth="0.95"
        />
        {/* Right bow loop */}
        <path
          d="M116 42 C148 20, 182 30, 172 52 C164 68, 134 58, 116 46 Z"
          fill={palette.main}
          fillOpacity={style === "organza" ? "0.42" : "0.85"}
          stroke={palette.stroke}
          strokeWidth="0.95"
        />
        {/* Soft trailing left ribbon tail */}
        <path
          d="M104 48 C96 78, 72 108, 62 142 L78 140 C86 112, 104 80, 110 50 Z"
          fill={palette.main}
          fillOpacity={style === "organza" ? "0.35" : "0.78"}
          stroke={palette.stroke}
          strokeWidth="0.7"
        />
        {/* Soft trailing right ribbon tail */}
        <path
          d="M116 48 C126 82, 148 110, 166 145 L146 138 C134 108, 118 82, 112 50 Z"
          fill={palette.main}
          fillOpacity={style === "organza" ? "0.38" : "0.8"}
          stroke={palette.stroke}
          strokeWidth="0.7"
        />
        {/* Silk highlight knot */}
        <ellipse
          cx="110"
          cy="44"
          rx="11"
          ry="8"
          fill={palette.main}
          stroke={palette.highlight}
          strokeOpacity="0.45"
          strokeWidth="0.9"
        />
      </svg>
    </div>
  );
}
