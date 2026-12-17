"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Loader2, Sparkles } from "lucide-react";
import type { PublicBouquetDTO } from "@/lib/bouquet-types";
import { buildLocalSharePath } from "@/lib/share-codec";
import {
  deleteLocalBouquet,
  listLocalBouquets,
} from "@/lib/local-bouquets";
import { BouquetCard } from "./BouquetCard";

interface ArchiveEntry {
  bouquet: PublicBouquetDTO;
  viewHref: string;
  remixHref: string;
  isLocal: boolean;
}

export function ArchiveClient() {
  const [serverBouquets, setServerBouquets] = useState<PublicBouquetDTO[]>([]);
  const [localBouquets, setLocalBouquets] = useState<PublicBouquetDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [deletingSlug, setDeletingSlug] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    // Browser-sealed bouquets are always available, even with no database.
    setLocalBouquets(listLocalBouquets());

    // Server-sealed bouquets appear whenever the API + database are present.
    fetch("/api/bouquets?mine=true")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.bouquets) setServerBouquets(data.bouquets);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const entries: ArchiveEntry[] = useMemo(() => {
    const merged: ArchiveEntry[] = [
      ...localBouquets.map((b) => ({
        bouquet: b,
        viewHref: buildLocalSharePath(b),
        remixHref: `/studio?remix=local:${b.slug}`,
        isLocal: true,
      })),
      ...serverBouquets
        .filter((b) => !localBouquets.some((l) => l.slug === b.slug))
        .map((b) => ({
          bouquet: b,
          viewHref: `/b/${b.slug}`,
          remixHref: `/studio?remix=${b.slug}`,
          isLocal: false,
        })),
    ];
    return merged.sort((a, b) =>
      b.bouquet.createdAt.localeCompare(a.bouquet.createdAt)
    );
  }, [localBouquets, serverBouquets]);

  const handleDelete = async (slug: string) => {
    const target = entries.find((e) => e.bouquet.slug === slug);
    if (!target) return;

    setDeletingSlug(slug);
    setErrorMsg(null);

    if (target.isLocal) {
      deleteLocalBouquet(slug);
      setLocalBouquets(listLocalBouquets());
      setDeletingSlug(null);
      return;
    }

    try {
      const res = await fetch(`/api/bouquets/${encodeURIComponent(slug)}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        setErrorMsg("Could not delete that bouquet.");
        return;
      }
      setServerBouquets((prev) => prev.filter((b) => b.slug !== slug));
    } catch {
      setErrorMsg("Network error while deleting bouquet.");
    } finally {
      setDeletingSlug(null);
    }
  };

  return (
    <div className="mx-auto max-w-[1400px] px-5 py-12 md:px-8 md:py-16">
      <header className="mb-10 flex flex-col items-start justify-between gap-4 border-b border-white/[0.08] pb-8 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono text-[10px] tracking-[0.22em] uppercase text-[#A8A39B]">
            Private Browser Archive
          </p>
          <h1 className="mt-2 font-serif text-4xl font-light text-[#F4F2EE] md:text-5xl">
            My Archive
          </h1>
          <p className="mt-2 max-w-md text-sm text-[#A8A39B]">
            Every bouquet you seal is kept in this browser — reopen its share
            link or remove it anytime, no account or database required.
          </p>
        </div>

        <Link
          href="/studio"
          className="inline-flex shrink-0 items-center gap-2 rounded-full bg-[#F4F2EE] px-5 py-2.5 text-[11px] font-medium tracking-[0.12em] uppercase text-[#050506] transition-colors hover:bg-[#E6DDD0]"
        >
          <Sparkles className="h-3.5 w-3.5" />
          <span>New Bouquet</span>
        </Link>
      </header>

      {errorMsg && (
        <div className="mb-6 rounded-xl border border-rose-500/30 bg-rose-950/35 px-4 py-3 text-xs text-rose-200">
          {errorMsg}
        </div>
      )}

      {loading ? (
        <div className="flex min-h-[280px] items-center justify-center">
          <Loader2 className="h-5 w-5 animate-spin text-[#E6DDD0]" />
        </div>
      ) : entries.length > 0 ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {entries.map((entry) => (
            <BouquetCard
              key={`${entry.isLocal ? "local" : "db"}-${entry.bouquet.id}`}
              bouquet={entry.bouquet}
              viewHref={entry.viewHref}
              remixHref={entry.remixHref}
              showOwnerActions
              onDelete={handleDelete}
              deleting={deletingSlug === entry.bouquet.slug}
            />
          ))}
        </div>
      ) : (
        <div className="flex min-h-[340px] flex-col items-center justify-center rounded-3xl border border-white/10 bg-[#070709] px-6 py-16 text-center">
          <p className="font-serif text-3xl font-light italic text-[#F4F2EE]/85">
            Your archive is still quiet.
          </p>
          <p className="mt-2 max-w-sm text-xs leading-relaxed text-[#A8A39B]">
            Once you compose and seal a bouquet in the Studio, it will appear
            right here along with its shareable recipient link.
          </p>
          <Link
            href="/studio"
            className="mt-6 inline-flex items-center gap-2 rounded-full border border-[#E6DDD0]/40 bg-[#E6DDD0]/10 px-6 py-2.5 text-[11px] font-medium tracking-[0.12em] uppercase text-[#E6DDD0] transition-colors hover:bg-[#E6DDD0]/20"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>Open Studio</span>
          </Link>
        </div>
      )}
    </div>
  );
}
