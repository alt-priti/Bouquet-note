import React from "react";
import Link from "next/link";
import { NocturneLogo } from "./Navbar";

export function Footer() {
  return (
    <footer className="border-t border-white/[0.08] bg-[#000000]">
      <div className="mx-auto flex max-w-[1400px] flex-col items-start justify-between gap-6 px-5 py-12 sm:flex-row sm:items-center md:px-8">
        <div className="flex items-center gap-2.5 text-[#F4F2EE]">
          <NocturneLogo className="h-4 w-4 text-[#E6DDD0]" />
          <span className="font-serif text-lg font-light tracking-[0.22em] uppercase">
            Nocturne
          </span>
          <span className="ml-2 font-mono text-[10px] tracking-[0.12em] uppercase text-[#A8A39B]">
            Liminal Floral Studio
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-6 text-[12px] tracking-[0.08em] uppercase text-[#A8A39B]">
          <Link href="/studio" className="transition-colors hover:text-[#F4F2EE]">
            Studio
          </Link>
          <Link href="/gallery" className="transition-colors hover:text-[#F4F2EE]">
            Gallery
          </Link>
          <Link href="/archive" className="transition-colors hover:text-[#F4F2EE]">
            My Archive
          </Link>
        </div>
      </div>
    </footer>
  );
}
