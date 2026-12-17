import React from "react";
import Link from "next/link";
import { Sparkles } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { LiminalAtmosphere } from "@/components/LiminalAtmosphere";

export default function NotFound() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-[#000000] text-[#F4F2EE]">
      <Navbar />
      <main className="relative flex min-h-[calc(100vh-4rem)] items-center justify-center px-6 text-center">
        <LiminalAtmosphere backdrop="fog-horizon" />
        <div className="relative z-10 max-w-md">
          <p className="font-mono text-[10px] tracking-[0.24em] uppercase text-[#A8A39B]">
            404 — Lost in the mist
          </p>
          <h1 className="mt-3 font-serif text-5xl font-light text-[#F4F2EE]">
            This bouquet has faded.
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-[#A8A39B]">
            The link you opened may have been removed or mistyped. You can browse curated arrangements or compose a new one in the dark.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/studio"
              className="inline-flex items-center gap-2 rounded-full bg-[#F4F2EE] px-6 py-3 text-[11px] font-medium tracking-[0.12em] uppercase text-[#050506] hover:bg-[#E6DDD0]"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Compose Bouquet</span>
            </Link>
            <Link
              href="/gallery"
              className="inline-flex items-center rounded-full border border-white/20 px-6 py-3 text-[11px] tracking-[0.12em] uppercase text-[#F4F2EE] hover:border-white/45"
            >
              Gallery
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
