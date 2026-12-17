import React from "react";
import Link from "next/link";
import { desc, eq } from "drizzle-orm";
import { ArrowRight, Sparkles } from "lucide-react";
import { db } from "@/db";
import { bouquets, type BouquetRow } from "@/db/schema";
import { toPublicBouquetDTO } from "@/lib/bouquet-mapper";
import { LOOKBOOK_REFERENCES } from "@/lib/flowers";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { LiminalAtmosphere } from "@/components/LiminalAtmosphere";
import { MotionPreviewStrip } from "@/components/MotionPreviewStrip";
import { BouquetCard } from "@/components/BouquetCard";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  let featuredRows: BouquetRow[] = [];
  try {
    featuredRows = await db
      .select()
      .from(bouquets)
      .where(eq(bouquets.isPublic, true))
      .orderBy(desc(bouquets.isFeatured), desc(bouquets.heartCount))
      .limit(4);
  } catch (err) {
    // Render the empty state gracefully when the database is unavailable
    // (e.g. DATABASE_URL not yet configured on the deployment target).
    console.error("Home featured bouquets fetch failed:", err);
  }

  const featured = featuredRows.map((r) => toPublicBouquetDTO(r));

  return (
    <div className="min-h-screen bg-[#000000] text-[#F4F2EE]">
      <Navbar />

      <main>
        {/* 1. ATMOSPHERIC OBSIDIAN HERO */}
        <section className="relative flex min-h-[calc(100vh-4rem)] w-full items-center justify-center overflow-hidden bg-[#000000] px-5 py-16 md:px-8">
          <LiminalAtmosphere
            backdrop="silver-eclipse"
            atmosphere={{ fog: true, pollen: true, grain: true, halo: true }}
          />

          <div className="relative z-10 mx-auto grid w-full max-w-[1320px] grid-cols-1 items-center gap-10 lg:grid-cols-12">
            {/* Editorial Copy */}
            <div className="order-2 flex flex-col items-center text-center lg:order-1 lg:col-span-6 lg:items-start lg:text-left">
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-3.5 py-1.5 backdrop-blur-md">
                <span className="h-1.5 w-1.5 rounded-full bg-[#E6DDD0]" />
                <span className="font-mono text-[10px] tracking-[0.2em] uppercase text-[#E6DDD0]">
                  Liminal Digital Floristry
                </span>
              </div>

              <h1 className="font-serif text-[clamp(3rem,6vw,5.4rem)] font-light leading-[0.98] tracking-[-0.025em] text-[#F4F2EE]">
                Send flowers that{" "}
                <span className="italic text-[#E6DDD0]">linger</span> in the
                dark.
              </h1>

              <p className="mt-6 max-w-lg text-[15px] leading-[1.7] text-[#A8A39B] md:text-[16px]">
                Compose animated fine-art bouquets against an infinite black
                void. Choose how each stem breathes, write a quiet dedication,
                and seal a living link for someone dear.
              </p>

              <div className="mt-9 flex flex-wrap items-center justify-center gap-3.5 lg:justify-start">
                <Link
                  href="/studio"
                  className="inline-flex items-center gap-2.5 rounded-full bg-[#F4F2EE] px-7 py-3.5 text-[12px] font-medium tracking-[0.12em] uppercase text-[#050506] transition-all hover:bg-[#E6DDD0]"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Compose a Bouquet</span>
                </Link>

                <Link
                  href="/gallery"
                  className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/[0.04] px-6 py-3.5 text-[12px] font-medium tracking-[0.12em] uppercase text-[#F4F2EE] backdrop-blur-md transition-all hover:border-white/45 hover:bg-white/[0.09]"
                >
                  <span>Explore Archive</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>

            {/* Ethereal Floating Hero Bouquet */}
            <div className="order-1 flex items-center justify-center lg:order-2 lg:col-span-6">
              <div className="relative aspect-[3/4] w-full max-w-[460px] lg:max-w-[540px]">
                {/* Soft radiant rim glow */}
                <div
                  className="pointer-events-none absolute inset-[14%] rounded-full blur-3xl"
                  style={{
                    background:
                      "radial-gradient(circle, rgba(230,221,208,0.18) 0%, rgba(200,162,176,0.08) 48%, transparent 72%)",
                  }}
                />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/hero-bouquet-opt.jpg"
                  alt="Ethereal dark liminal bouquet floating on obsidian black"
                  className="animate-hero-breath hero-vignette-mask relative h-full w-full object-contain mix-blend-lighten"
                />
              </div>
            </div>
          </div>
        </section>

        {/* 2. FIVE SIGNATURE ANIMATION MODES */}
        <MotionPreviewStrip />

        {/* 3. PINTEREST-INSPIRED LIMINAL LOOKBOOK */}
        <section className="mx-auto max-w-[1400px] px-5 py-16 md:px-8 md:py-24">
          <div className="mb-12 flex flex-col items-start justify-between gap-4 border-b border-white/[0.08] pb-6 sm:flex-row sm:items-end">
            <div>
              <p className="font-mono text-[11px] tracking-[0.2em] uppercase text-[#A8A39B]">
                02 — Visual References
              </p>
              <h2 className="mt-2 font-serif text-3xl font-light tracking-[-0.01em] text-[#F4F2EE] md:text-5xl">
                After-hours botanical studies.
              </h2>
            </div>
            <p className="max-w-sm text-sm leading-relaxed text-[#A8A39B]">
              Mood references inspired by dark chiaroscuro floristry. Tap any study to open its lighting & motion preset inside the studio.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {LOOKBOOK_REFERENCES.map((ref, idx) => (
              <Link
                key={ref.id}
                href={`/studio?mode=${ref.presetMode}&backdrop=${ref.presetBackdrop}`}
                className={`group relative overflow-hidden rounded-2xl border border-white/[0.1] bg-[#070709] transition-all duration-500 hover:border-white/30 ${
                  idx % 2 === 1 ? "lg:mt-8" : ""
                }`}
              >
                <div className="relative aspect-[3/4] w-full overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={ref.imageUrl}
                    alt={ref.title}
                    className="h-full w-full object-cover brightness-[0.86] contrast-[1.06] transition-transform duration-700 group-hover:scale-105 group-hover:brightness-95"
                  />
                  <div
                    className="absolute inset-0"
                    style={{
                      background:
                        "linear-gradient(to top, rgba(0,0,0,0.92) 8%, rgba(0,0,0,0.22) 52%, rgba(0,0,0,0.25) 100%)",
                    }}
                  />
                  <div className="absolute inset-x-0 bottom-0 p-5">
                    <span className="inline-block rounded-full border border-white/15 bg-black/50 px-2.5 py-0.5 font-mono text-[10px] tracking-[0.14em] uppercase text-[#E6DDD0] backdrop-blur-md">
                      {ref.mood}
                    </span>
                    <h3 className="mt-2.5 font-serif text-[23px] font-light text-[#F4F2EE]">
                      {ref.title}
                    </h3>
                    <p className="mt-1 text-xs text-[#A8A39B]">{ref.caption}</p>
                    <p className="mt-2 font-mono text-[10px] text-[#A8A39B]/70">
                      Study via Pexels / {ref.credit}
                    </p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* 4. FEATURED SHARED BOUQUETS FROM POSTGRESQL */}
        <section className="mx-auto max-w-[1400px] px-5 py-16 md:px-8 md:py-24">
          <div className="mb-12 flex flex-col items-start justify-between gap-4 border-b border-white/[0.08] pb-6 sm:flex-row sm:items-end">
            <div>
              <p className="font-mono text-[11px] tracking-[0.2em] uppercase text-[#A8A39B]">
                03 — Curated Archive
              </p>
              <h2 className="mt-2 font-serif text-3xl font-light tracking-[-0.01em] text-[#F4F2EE] md:text-5xl">
                Living bouquets left in the dark.
              </h2>
            </div>
            <Link
              href="/gallery"
              className="inline-flex items-center gap-2 text-xs tracking-[0.12em] uppercase text-[#E6DDD0] transition-colors hover:text-[#F4F2EE]"
            >
              <span>View all arrangements</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {featured.length > 0 ? (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {featured.map((b) => (
                <BouquetCard key={b.id} bouquet={b} />
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-white/10 bg-[#070709] p-12 text-center">
              <p className="font-serif text-2xl font-light italic text-[#A8A39B]">
                No arrangements sealed yet. Be the first to compose one.
              </p>
            </div>
          )}
        </section>
      </main>

      <Footer />
    </div>
  );
}
