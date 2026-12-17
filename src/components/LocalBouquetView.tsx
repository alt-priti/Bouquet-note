"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Sparkles } from "lucide-react";
import type { PublicBouquetDTO } from "@/lib/bouquet-types";
import { decodeShareData, sharePayloadToDTO } from "@/lib/share-codec";
import { getLocalHearted } from "@/lib/local-bouquets";
import { RecipientSanctuary } from "./RecipientSanctuary";
import { LiminalAtmosphere } from "./LiminalAtmosphere";

type ViewState =
  | { status: "loading" }
  | { status: "ready"; bouquet: PublicBouquetDTO }
  | { status: "error" };

export function LocalBouquetView() {
  const [state, setState] = useState<ViewState>({ status: "loading" });

  useEffect(() => {
    const hash = window.location.hash.replace(/^#/, "");
    if (!hash) {
      setState({ status: "error" });
      return;
    }
    const payload = decodeShareData(hash);
    if (!payload) {
      setState({ status: "error" });
      return;
    }
    const dto = sharePayloadToDTO(payload);
    dto.hasHearted = getLocalHearted(dto.slug);
    setState({ status: "ready", bouquet: dto });
  }, []);

  if (state.status === "loading") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#000000]">
        <div className="h-8 w-8 animate-spin rounded-full border border-[#E6DDD0]/25 border-t-[#E6DDD0]" />
      </div>
    );
  }

  if (state.status === "error") {
    return (
      <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#000000] px-6 text-center text-[#F4F2EE]">
        <LiminalAtmosphere backdrop="fog-horizon" />
        <div className="relative z-10 max-w-md">
          <p className="font-mono text-[10px] tracking-[0.24em] uppercase text-[#A8A39B]">
            Incomplete Link
          </p>
          <h1 className="mt-3 font-serif text-4xl font-light">
            This bouquet link is missing its bloom data.
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-[#A8A39B]">
            The share link may have been copied incompletely. Ask the sender to
            copy the full link — including everything after the # symbol.
          </p>
          <Link
            href="/studio"
            className="mt-8 inline-flex items-center gap-2 rounded-full bg-[#F4F2EE] px-6 py-3 text-[11px] font-medium tracking-[0.12em] uppercase text-[#050506] transition-colors hover:bg-[#E6DDD0]"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>Compose Your Own</span>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <RecipientSanctuary
      initialBouquet={state.bouquet}
      initialHearted={state.bouquet.hasHearted ?? false}
      localOnly
    />
  );
}
