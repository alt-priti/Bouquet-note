"use client";

import React from "react";
import type { CardTheme } from "@/lib/bouquet-types";
import { CARD_THEME_META } from "@/lib/flowers";

interface DedicationCardProps {
  recipientName: string;
  senderName?: string;
  message: string;
  theme: CardTheme;
  title?: string;
  className?: string;
}

export function DedicationCard({
  recipientName,
  senderName,
  message,
  theme,
  title,
  className = "",
}: DedicationCardProps) {
  const t = CARD_THEME_META[theme] ?? CARD_THEME_META.obsidian;

  return (
    <div
      className={`relative overflow-hidden rounded-2xl border p-6 backdrop-blur-xl sm:p-8 ${t.bgClass} ${t.borderClass} ${className}`}
    >
      {/* Subtle top shimmer hairline */}
      <div
        className="pointer-events-none absolute inset-x-8 top-0 h-px opacity-60"
        style={{
          background: `linear-gradient(90deg, transparent, ${t.sealColor}, transparent)`,
        }}
      />

      {/* Tiny botanical seal emblem */}
      <div className="mb-5 flex items-center justify-between gap-4">
        <div>
          <p
            className={`font-mono text-[10px] tracking-[0.22em] uppercase ${t.mutedClass}`}
          >
            For {recipientName || "Someone Dear"}
          </p>
          {title && title.trim().length > 0 && (
            <p
              className={`mt-1 font-serif text-lg font-light italic opacity-80 ${t.textClass}`}
            >
              {title}
            </p>
          )}
        </div>
        <div
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border"
          style={{
            borderColor: `${t.sealColor}4D`,
            backgroundColor: `${t.sealColor}14`,
            color: t.sealColor,
          }}
          aria-hidden="true"
        >
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none">
            <path
              d="M12 4C10.5 8 8 10.5 4 12C8 13.5 10.5 16 12 20C13.5 16 16 13.5 20 12C16 10.5 13.5 8 12 4Z"
              stroke="currentColor"
              strokeWidth="1.2"
            />
          </svg>
        </div>
      </div>

      {/* Poetic message body */}
      <p
        className={`whitespace-pre-wrap font-serif text-[21px] font-light leading-[1.52] tracking-[0.01em] sm:text-[23px] ${t.textClass}`}
      >
        “{message || "Your quiet dedication will appear here."}”
      </p>

      {/* Signature */}
      <div className="mt-6 flex items-center justify-between border-t border-current/10 pt-4">
        <span
          className={`font-mono text-[10px] tracking-[0.18em] uppercase opacity-65 ${t.mutedClass}`}
        >
          Nocturne Archive
        </span>
        {senderName && senderName.trim().length > 0 ? (
          <span className={`font-serif text-[17px] italic ${t.textClass}`}>
            — {senderName}
          </span>
        ) : (
          <span className={`font-serif text-[15px] italic opacity-60 ${t.mutedClass}`}>
            — A quiet admirer
          </span>
        )}
      </div>
    </div>
  );
}
