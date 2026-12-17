"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Sparkles } from "lucide-react";

export function NocturneLogo({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <circle
        cx="16"
        cy="16"
        r="12"
        stroke="currentColor"
        strokeWidth="0.9"
        strokeOpacity="0.45"
      />
      <path
        d="M16 7C14 11.5 11.5 14 7 16C11.5 18 14 20.5 16 25C18 20.5 20.5 18 25 16C20.5 14 18 11.5 16 7Z"
        stroke="currentColor"
        strokeWidth="1.1"
        strokeLinejoin="round"
      />
      <circle cx="16" cy="16" r="1.4" fill="currentColor" />
    </svg>
  );
}

export function Navbar() {
  const pathname = usePathname();

  const navItems = [
    { href: "/", label: "Home" },
    { href: "/studio", label: "Studio" },
    { href: "/gallery", label: "Gallery" },
    { href: "/archive", label: "Archive" },
  ];

  return (
    <header className="sticky top-0 z-50 h-16 w-full border-b border-white/[0.08] bg-[#000000]/78 backdrop-blur-xl">
      <div className="mx-auto flex h-full max-w-[1400px] items-center justify-between gap-4 px-5 md:px-8">
        <Link
          href="/"
          className="flex shrink-0 items-center gap-2.5 whitespace-nowrap text-[#F4F2EE] transition-opacity hover:opacity-85"
        >
          <NocturneLogo className="h-5 w-5 text-[#E6DDD0]" />
          <span className="font-serif text-[21px] font-light tracking-[0.22em] uppercase">
            Nocturne
          </span>
        </Link>

        <nav className="hidden items-center gap-7 sm:flex">
          {navItems.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative shrink-0 whitespace-nowrap py-1 text-[13px] tracking-[0.08em] uppercase transition-colors ${
                  active
                    ? "text-[#F4F2EE]"
                    : "text-[#A8A39B] hover:text-[#F4F2EE]"
                }`}
              >
                {item.label}
                {active && (
                  <span className="absolute inset-x-0 -bottom-[2px] h-px bg-gradient-to-r from-transparent via-[#E6DDD0] to-transparent" />
                )}
              </Link>
            );
          })}
        </nav>

        <div className="flex shrink-0 items-center gap-3">
          <Link
            href="/gallery"
            className="inline-flex shrink-0 whitespace-nowrap text-[12px] tracking-[0.08em] uppercase text-[#A8A39B] transition-colors hover:text-[#F4F2EE] sm:hidden"
          >
            Gallery
          </Link>
          <Link
            href="/studio"
            className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full border border-white/25 bg-white/[0.06] px-4 py-2 text-[12px] font-medium tracking-[0.1em] uppercase text-[#F4F2EE] transition-all hover:border-[#E6DDD0]/60 hover:bg-white/[0.12]"
          >
            <Sparkles className="h-3.5 w-3.5 text-[#E6DDD0]" />
            <span>Compose</span>
          </Link>
        </div>
      </div>
    </header>
  );
}
