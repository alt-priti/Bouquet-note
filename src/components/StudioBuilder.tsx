"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowDown,
  ArrowUp,
  Check,
  Copy,
  ExternalLink,
  Eye,
  FlipHorizontal2,
  Layers,
  Loader2,
  Pause,
  Play,
  Plus,
  RotateCcw,
  RotateCw,
  Search,
  Sparkles,
  Trash2,
  Undo2,
  Wand2,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import {
  ANIMATION_INTENSITIES,
  ANIMATION_MODES,
  BACKDROP_PRESETS,
  CARD_THEMES,
  WRAPPER_STYLES,
  type AnimationIntensity,
  type AnimationMode,
  type AtmosphereConfig,
  type BackdropPreset,
  type CardTheme,
  type PlacedStem,
  type PublicBouquetDTO,
  type WrapperStyle,
} from "@/lib/bouquet-types";
import {
  ANIMATION_MODE_META,
  BACKDROP_META,
  CARD_THEME_META,
  FLOWER_CATALOG,
  FLOWER_MAP,
  INTENSITY_MULTIPLIERS,
  WHISPER_PROMPTS,
  WRAPPER_META,
  autoArrangeBouquet,
  createStarterBouquet,
  type FlowerCategory,
} from "@/lib/flowers";
import { BouquetCanvas } from "./BouquetCanvas";
import { DedicationCard } from "./DedicationCard";
import {
  buildLocalSharePath,
} from "@/lib/share-codec";
import {
  getLocalBouquet,
  saveLocalBouquet,
} from "@/lib/local-bouquets";
import { nanoid } from "nanoid";

type RightTab = "motion" | "style" | "dedication";

const CATEGORY_TABS: Array<{ id: "all" | FlowerCategory; label: string }> = [
  { id: "all", label: "All" },
  { id: "focal", label: "Focal" },
  { id: "secondary", label: "Tall" },
  { id: "foliage", label: "Foliage" },
  { id: "filler", label: "Filler" },
];

export function StudioBuilder() {
  const searchParams = useSearchParams();

  const [stems, setStems] = useState<PlacedStem[]>(() =>
    createStarterBouquet()
  );
  const [history, setHistory] = useState<PlacedStem[][]>([]);
  const [selectedStemId, setSelectedStemId] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [category, setCategory] = useState<"all" | FlowerCategory>("all");

  const [animationMode, setAnimationMode] = useState<AnimationMode>("sway");
  const [animationIntensity, setAnimationIntensity] =
    useState<AnimationIntensity>("balanced");
  const [wrapperStyle, setWrapperStyle] = useState<WrapperStyle>("organza");
  const [backdropPreset, setBackdropPreset] = useState<BackdropPreset>("void");
  const [atmosphere, setAtmosphere] = useState<AtmosphereConfig>({
    fog: true,
    pollen: true,
    grain: true,
    halo: true,
  });

  const [title, setTitle] = useState("");
  const [recipientName, setRecipientName] = useState("");
  const [senderName, setSenderName] = useState("");
  const [message, setMessage] = useState("");
  const [cardTheme, setCardTheme] = useState<CardTheme>("obsidian");
  const [isPublic, setIsPublic] = useState(true);

  const [rightTab, setRightTab] = useState<RightTab>("motion");
  const [paused, setPaused] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [sealedResult, setSealedResult] = useState<{
    bouquet: PublicBouquetDTO;
    sharePath: string;
  } | null>(null);
  const [copied, setCopied] = useState(false);
  const [remixLoading, setRemixLoading] = useState(false);

  const idCounter = useRef(100);
  const initApplied = useRef(false);

  // Hydrate initial presets or remix bouquet from query string
  useEffect(() => {
    if (initApplied.current) return;
    initApplied.current = true;

    const modeParam = searchParams.get("mode");
    const backdropParam = searchParams.get("backdrop");
    const remixSlug = searchParams.get("remix");

    if (modeParam && (ANIMATION_MODES as readonly string[]).includes(modeParam)) {
      setAnimationMode(modeParam as AnimationMode);
    }
    if (
      backdropParam &&
      (BACKDROP_PRESETS as readonly string[]).includes(backdropParam)
    ) {
      setBackdropPreset(backdropParam as BackdropPreset);
    }

    const applyRemix = (b: PublicBouquetDTO) => {
      setStems(b.stems.length > 0 ? b.stems : createStarterBouquet());
      setAnimationMode(b.animationMode);
      setAnimationIntensity(b.animationIntensity);
      setWrapperStyle(b.wrapperStyle);
      setBackdropPreset(b.backdropPreset);
      setAtmosphere(b.atmosphere);
      setCardTheme(b.cardTheme);
      setTitle(b.title ? `${b.title} (Remix)` : "");
      setMessage(b.message);
      setRecipientName(b.recipientName);
      setSenderName(b.senderName);
    };

    if (remixSlug) {
      setRemixLoading(true);
      if (remixSlug.startsWith("local:")) {
        // Frontend-only remix: hydrate directly from this browser's archive.
        const local = getLocalBouquet(remixSlug.slice(6));
        if (local) applyRemix(local);
        setRemixLoading(false);
      } else {
        fetch(`/api/bouquets/${encodeURIComponent(remixSlug)}`)
          .then((res) => (res.ok ? res.json() : null))
          .then((payload) => {
            const b: PublicBouquetDTO | undefined = payload?.bouquet;
            if (b) applyRemix(b);
          })
          .catch(() => {})
          .finally(() => setRemixLoading(false));
      }
    }
  }, [searchParams]);

  const pushHistory = (current: PlacedStem[]) => {
    setHistory((prev) => [...prev.slice(-15), current]);
  };

  const handleAddFlower = (flowerId: string) => {
    const spec = FLOWER_MAP[flowerId];
    if (!spec) return;
    if (stems.length >= 24) {
      setErrorMsg("Maximum 24 stems per bouquet.");
      return;
    }
    setErrorMsg(null);
    pushHistory(stems);
    idCounter.current += 1;
    const newId = `st-${idCounter.current}-${Date.now().toString(36)}`;
    const maxZ = stems.reduce((acc, s) => Math.max(acc, s.zIndex), 0);
    const offset = ((stems.length * 13) % 28) - 14;
    const nextStem: PlacedStem = {
      id: newId,
      flowerId,
      x: Number((50 + offset).toFixed(1)),
      y: Number((62 + ((stems.length % 3) - 1) * 4).toFixed(1)),
      scale: spec.defaultScale,
      rotation: Number((offset * 1.1).toFixed(1)),
      zIndex: maxZ + 1,
      flipX: stems.length % 2 === 1,
      phaseOffset: Number(((stems.length * 0.27) % 1).toFixed(2)),
    };
    setStems((prev) => [...prev, nextStem]);
    setSelectedStemId(newId);
  };

  const handleAutoArrange = () => {
    if (stems.length === 0) return;
    pushHistory(stems);
    setStems(autoArrangeBouquet(stems));
  };

  const handleUndo = () => {
    if (history.length === 0) return;
    const prev = history[history.length - 1];
    setHistory((h) => h.slice(0, -1));
    setStems(prev);
    setSelectedStemId(null);
  };

  const handleClear = () => {
    if (stems.length === 0) return;
    pushHistory(stems);
    setStems([]);
    setSelectedStemId(null);
  };

  const handleMoveStem = (id: string, x: number, y: number) => {
    setStems((prev) => prev.map((s) => (s.id === id ? { ...s, x, y } : s)));
  };

  const updateSelectedStem = (updater: (s: PlacedStem) => PlacedStem) => {
    if (!selectedStemId) return;
    setStems((prev) =>
      prev.map((s) => (s.id === selectedStemId ? updater(s) : s))
    );
  };

  const handleDuplicateSelected = () => {
    const target = stems.find((s) => s.id === selectedStemId);
    if (!target || stems.length >= 24) return;
    pushHistory(stems);
    idCounter.current += 1;
    const newId = `st-${idCounter.current}-${Date.now().toString(36)}`;
    const maxZ = stems.reduce((acc, s) => Math.max(acc, s.zIndex), 0);
    const copy: PlacedStem = {
      ...target,
      id: newId,
      x: Math.min(88, target.x + 6),
      y: Math.max(28, target.y - 3),
      rotation: Math.min(60, target.rotation + 8),
      zIndex: maxZ + 1,
      phaseOffset: Number(((target.phaseOffset + 0.35) % 1).toFixed(2)),
    };
    setStems((prev) => [...prev, copy]);
    setSelectedStemId(newId);
  };

  const handleRemoveSelected = () => {
    if (!selectedStemId) return;
    pushHistory(stems);
    setStems((prev) => prev.filter((s) => s.id !== selectedStemId));
    setSelectedStemId(null);
  };

  const handleBringForward = () => {
    if (!selectedStemId) return;
    const maxZ = stems.reduce((acc, s) => Math.max(acc, s.zIndex), 0);
    updateSelectedStem((s) => ({ ...s, zIndex: Math.min(180, maxZ + 1) }));
  };

  const handleSendBack = () => {
    if (!selectedStemId) return;
    const minZ = stems.reduce((acc, s) => Math.min(acc, s.zIndex), 1);
    updateSelectedStem((s) => ({ ...s, zIndex: Math.max(1, minZ - 1) }));
  };

  const filteredCatalog = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return FLOWER_CATALOG.filter((f) => {
      if (category !== "all" && f.category !== category) return false;
      if (!q) return true;
      return (
        f.name.toLowerCase().includes(q) ||
        f.latinName.toLowerCase().includes(q) ||
        f.meaning.toLowerCase().includes(q)
      );
    });
  }, [category, searchQuery]);

  const selectedStem = useMemo(
    () => stems.find((s) => s.id === selectedStemId) ?? null,
    [stems, selectedStemId]
  );

  const handlePublish = async () => {
    setErrorMsg(null);
    if (stems.length === 0) {
      setErrorMsg("Add at least one flower stem before sealing.");
      return;
    }
    if (!recipientName.trim()) {
      setRightTab("dedication");
      setErrorMsg("Please enter the recipient's name on your dedication card.");
      return;
    }
    if (!message.trim()) {
      setRightTab("dedication");
      setErrorMsg("Write a short mini message to accompany your bouquet.");
      return;
    }

    setSaving(true);

    // Frontend-only fallback: when no database is configured, the bouquet is
    // sealed entirely in the browser and shared via a self-contained link
    // that carries the bouquet data in its URL hash.
    const sealLocally = () => {
      const shortId = nanoid(8).toLowerCase().replace(/[^a-z0-9]/g, "x");
      const now = new Date().toISOString();
      const localDto: PublicBouquetDTO = {
        id: `local-${shortId}`,
        slug: `l-${shortId}`,
        title: title.trim() || `Nocturne for ${recipientName.trim()}`,
        recipientName: recipientName.trim(),
        senderName: senderName.trim(),
        message: message.trim(),
        cardTheme,
        wrapperStyle,
        backdropPreset,
        animationMode,
        animationIntensity,
        atmosphere,
        stems,
        isPublic: false,
        isFeatured: false,
        viewCount: 0,
        heartCount: 0,
        createdAt: now,
        updatedAt: now,
        isOwner: true,
        hasHearted: false,
      };
      saveLocalBouquet(localDto);
      setSealedResult({
        bouquet: localDto,
        sharePath: buildLocalSharePath(localDto),
      });
    };

    try {
      const res = await fetch("/api/bouquets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim() || `Nocturne for ${recipientName.trim()}`,
          recipientName: recipientName.trim(),
          senderName: senderName.trim(),
          message: message.trim(),
          cardTheme,
          wrapperStyle,
          backdropPreset,
          animationMode,
          animationIntensity,
          atmosphere,
          stems,
          isPublic,
        }),
      });

      if (res.status === 503) {
        // No database configured — seal fully in the browser instead.
        sealLocally();
        return;
      }

      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Could not seal your bouquet.");
        return;
      }
      setSealedResult({
        bouquet: data.bouquet,
        sharePath: data.sharePath,
      });
    } catch {
      // API unreachable (static deployment) — seal fully in the browser.
      sealLocally();
    } finally {
      setSaving(false);
    }
  };

  const fullShareUrl = useMemo(() => {
    if (!sealedResult) return "";
    if (typeof window === "undefined") return sealedResult.sharePath;
    return `${window.location.origin}${sealedResult.sharePath}`;
  }, [sealedResult]);

  const handleCopyLink = async () => {
    if (!fullShareUrl) return;
    try {
      await navigator.clipboard.writeText(fullShareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-[1520px] px-4 py-5 md:px-6">
      {/* Studio Heading */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="font-mono text-[10px] tracking-[0.2em] uppercase text-[#A8A39B]">
            Nocturne Atelier {remixLoading ? "· Loading remix..." : ""}
          </p>
          <h1 className="font-serif text-2xl font-light tracking-[-0.01em] text-[#F4F2EE] md:text-3xl">
            Compose a living bouquet.
          </h1>
        </div>
        <div className="flex items-center gap-2 text-xs text-[#A8A39B]">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-[#0A0A0C] px-3 py-1 font-mono text-[10px] tracking-[0.1em] uppercase text-[#E6DDD0]">
            <Layers className="h-3 w-3" />
            {stems.length} / 24 stems
          </span>
          <span className="hidden items-center gap-1.5 rounded-full border border-white/12 bg-[#0A0A0C] px-3 py-1 font-mono text-[10px] tracking-[0.1em] uppercase text-[#A8A39B] sm:inline-flex">
            {ANIMATION_MODE_META[animationMode].label}
          </span>
        </div>
      </div>

      {/* 3-Column Atelier Grid */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[290px_minmax(0,1fr)_340px]">
        {/* LEFT PANEL: Botanical Specimen Library */}
        <aside className="flex max-h-[600px] flex-col overflow-hidden rounded-2xl border border-white/[0.11] bg-[#070709] lg:h-[calc(100vh-11rem)] lg:max-h-[820px]">
          <div className="border-b border-white/[0.08] p-3.5">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#A8A39B]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search flora or meaning..."
                className="w-full rounded-xl border border-white/12 bg-[#000000] py-2 pl-9 pr-3 text-xs text-[#F4F2EE] placeholder:text-[#A8A39B]/60 focus:border-[#E6DDD0]/45 focus:outline-none"
              />
            </div>

            <div className="mt-3 flex flex-wrap gap-1">
              {CATEGORY_TABS.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setCategory(tab.id)}
                  className={`rounded-full px-2.5 py-1 text-[10px] tracking-[0.08em] uppercase transition-colors ${
                    category === tab.id
                      ? "bg-[#E6DDD0] text-[#050506]"
                      : "border border-white/10 bg-white/[0.03] text-[#A8A39B] hover:border-white/25 hover:text-[#F4F2EE]"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid flex-1 grid-cols-2 gap-2.5 overflow-y-auto p-3">
            {filteredCatalog.map((flower) => (
              <button
                key={flower.id}
                type="button"
                onClick={() => handleAddFlower(flower.id)}
                className="group relative flex flex-col overflow-hidden rounded-xl border border-white/[0.09] bg-[#000000] p-2 text-left transition-all hover:border-[#E6DDD0]/45 hover:bg-[#0D0D10]"
              >
                <div className="relative flex aspect-[4/5] w-full items-center justify-center overflow-hidden rounded-lg bg-[#050507]">
                  <div
                    className="pointer-events-none absolute inset-0 opacity-35"
                    style={{
                      background: `radial-gradient(circle at 50% 45%, ${flower.colorHex}33 0%, transparent 68%)`,
                    }}
                  />
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={flower.imageSrc}
                    alt={flower.name}
                    className="relative h-[88%] w-[88%] object-contain transition-transform duration-500 group-hover:scale-110"
                    style={{ filter: flower.filterCss }}
                  />
                  <span className="absolute right-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-full border border-white/15 bg-black/70 text-[#E6DDD0] opacity-75 transition-all group-hover:border-[#E6DDD0]/60 group-hover:opacity-100">
                    <Plus className="h-3 w-3" />
                  </span>
                </div>
                <p className="mt-2 truncate font-serif text-[14px] font-light text-[#F4F2EE]">
                  {flower.name}
                </p>
                <p className="line-clamp-1 text-[10px] text-[#A8A39B]">
                  {flower.meaning}
                </p>
              </button>
            ))}
            {filteredCatalog.length === 0 && (
              <div className="col-span-2 py-12 text-center text-xs text-[#A8A39B]">
                No specimens match “{searchQuery}”.
              </div>
            )}
          </div>
        </aside>

        {/* CENTER STAGE: Live Animated Bouquet Canvas */}
        <section className="flex flex-col gap-3">
          {/* Canvas Top Action Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-white/[0.11] bg-[#070709] px-3.5 py-2.5">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={handleAutoArrange}
                disabled={stems.length === 0}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#E6DDD0]/30 bg-[#E6DDD0]/10 px-3 py-1.5 text-[11px] font-medium tracking-[0.06em] uppercase text-[#E6DDD0] transition-colors hover:bg-[#E6DDD0]/20 disabled:opacity-35"
              >
                <Wand2 className="h-3 w-3" />
                <span>Auto-Arrange</span>
              </button>
              <button
                type="button"
                onClick={handleUndo}
                disabled={history.length === 0}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/12 px-3 py-1.5 text-[11px] text-[#A8A39B] transition-colors hover:border-white/30 hover:text-[#F4F2EE] disabled:opacity-35"
              >
                <Undo2 className="h-3 w-3" />
                <span>Undo</span>
              </button>
              <button
                type="button"
                onClick={handleClear}
                disabled={stems.length === 0}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/12 px-3 py-1.5 text-[11px] text-[#A8A39B] transition-colors hover:border-rose-400/40 hover:text-rose-300 disabled:opacity-35"
              >
                <Trash2 className="h-3 w-3" />
                <span>Clear</span>
              </button>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setPaused((p) => !p)}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.04] px-3 py-1.5 text-[11px] text-[#F4F2EE] transition-colors hover:border-white/35"
              >
                {paused ? (
                  <>
                    <Play className="h-3 w-3 text-[#E6DDD0]" />
                    <span>Resume Motion</span>
                  </>
                ) : (
                  <>
                    <Pause className="h-3 w-3 text-[#E6DDD0]" />
                    <span>Pause</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => setPreviewOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.04] px-3 py-1.5 text-[11px] text-[#F4F2EE] transition-colors hover:border-white/35"
              >
                <Eye className="h-3 w-3" />
                <span className="hidden sm:inline">Preview</span>
              </button>
            </div>
          </div>

          {/* Interactive Pure Black Bouquet Stage */}
          <div className="relative flex-1 overflow-hidden rounded-2xl border border-white/[0.12] bg-[#000000]">
            <BouquetCanvas
              stems={stems}
              animationMode={animationMode}
              animationIntensity={animationIntensity}
              wrapperStyle={wrapperStyle}
              backdropPreset={backdropPreset}
              atmosphere={atmosphere}
              paused={paused}
              interactive
              selectedStemId={selectedStemId}
              onSelectStem={setSelectedStemId}
              onMoveStem={handleMoveStem}
              className="aspect-[4/5] w-full max-h-[700px] lg:h-[calc(100vh-15.5rem)] lg:max-h-[735px] lg:aspect-auto"
            />

            {/* Hint chip */}
            {!selectedStem && stems.length > 0 && (
              <div className="pointer-events-none absolute bottom-3 left-1/2 z-30 -translate-x-1/2 whitespace-nowrap rounded-full border border-white/10 bg-black/65 px-3 py-1 font-mono text-[10px] tracking-[0.08em] text-[#A8A39B] backdrop-blur-md">
                Drag stems to reposition · Click a flower to transform
              </div>
            )}

            {/* Selected Stem Floating Inspector */}
            {selectedStem && (
              <div className="absolute bottom-3 left-1/2 z-40 flex max-w-[95%] -translate-x-1/2 flex-wrap items-center justify-center gap-1 rounded-2xl border border-[#E6DDD0]/30 bg-[#0B0B0F]/92 px-3 py-2 backdrop-blur-xl">
                <button
                  type="button"
                  title="Scale down"
                  onClick={() =>
                    updateSelectedStem((s) => ({
                      ...s,
                      scale: Math.max(0.45, Number((s.scale - 0.1).toFixed(2))),
                    }))
                  }
                  className="rounded-lg p-1.5 text-[#E6DDD0] hover:bg-white/10"
                >
                  <ZoomOut className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  title="Scale up"
                  onClick={() =>
                    updateSelectedStem((s) => ({
                      ...s,
                      scale: Math.min(1.7, Number((s.scale + 0.1).toFixed(2))),
                    }))
                  }
                  className="rounded-lg p-1.5 text-[#E6DDD0] hover:bg-white/10"
                >
                  <ZoomIn className="h-3.5 w-3.5" />
                </button>
                <span className="mx-0.5 h-4 w-px bg-white/12" />
                <button
                  type="button"
                  title="Rotate left"
                  onClick={() =>
                    updateSelectedStem((s) => ({
                      ...s,
                      rotation: Math.max(-85, s.rotation - 8),
                    }))
                  }
                  className="rounded-lg p-1.5 text-[#E6DDD0] hover:bg-white/10"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  title="Rotate right"
                  onClick={() =>
                    updateSelectedStem((s) => ({
                      ...s,
                      rotation: Math.min(85, s.rotation + 8),
                    }))
                  }
                  className="rounded-lg p-1.5 text-[#E6DDD0] hover:bg-white/10"
                >
                  <RotateCw className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  title="Flip horizontally"
                  onClick={() =>
                    updateSelectedStem((s) => ({ ...s, flipX: !s.flipX }))
                  }
                  className="rounded-lg p-1.5 text-[#E6DDD0] hover:bg-white/10"
                >
                  <FlipHorizontal2 className="h-3.5 w-3.5" />
                </button>
                <span className="mx-0.5 h-4 w-px bg-white/12" />
                <button
                  type="button"
                  title="Bring forward"
                  onClick={handleBringForward}
                  className="rounded-lg p-1.5 text-[#E6DDD0] hover:bg-white/10"
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  title="Send back"
                  onClick={handleSendBack}
                  className="rounded-lg p-1.5 text-[#E6DDD0] hover:bg-white/10"
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  title="Duplicate stem"
                  onClick={handleDuplicateSelected}
                  className="rounded-lg p-1.5 text-[#E6DDD0] hover:bg-white/10"
                >
                  <Copy className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  title="Remove stem"
                  onClick={handleRemoveSelected}
                  className="rounded-lg p-1.5 text-rose-300 hover:bg-rose-500/20"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
          </div>
        </section>

        {/* RIGHT PANEL: Motion, Liminal Style & Dedication */}
        <aside className="flex flex-col overflow-hidden rounded-2xl border border-white/[0.11] bg-[#070709] lg:h-[calc(100vh-11rem)] lg:max-h-[820px]">
          {/* Segmented Tabs */}
          <div className="grid grid-cols-3 border-b border-white/[0.08] p-1.5">
            {(
              [
                { id: "motion", label: "Motion" },
                { id: "style", label: "Aura" },
                { id: "dedication", label: "Note" },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setRightTab(t.id)}
                className={`rounded-xl py-2 text-[11px] font-medium tracking-[0.1em] uppercase transition-all ${
                  rightTab === t.id
                    ? "bg-white/[0.1] text-[#F4F2EE]"
                    : "text-[#A8A39B] hover:text-[#F4F2EE]"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="flex-1 overflow-y-auto p-4">
            {/* TAB 1: ANIMATION MODE & ATMOSPHERE */}
            {rightTab === "motion" && (
              <div className="space-y-5">
                <div>
                  <p className="font-mono text-[10px] tracking-[0.18em] uppercase text-[#A8A39B]">
                    Flower Animation Mode
                  </p>
                  <div className="mt-2.5 space-y-2">
                    {ANIMATION_MODES.map((mode) => {
                      const meta = ANIMATION_MODE_META[mode];
                      const active = animationMode === mode;
                      return (
                        <button
                          key={mode}
                          type="button"
                          onClick={() => setAnimationMode(mode)}
                          className={`flex w-full items-start justify-between gap-3 rounded-xl border p-3 text-left transition-all ${
                            active
                              ? "border-[#E6DDD0]/50 bg-[#E6DDD0]/[0.08]"
                              : "border-white/[0.09] bg-[#000000] hover:border-white/25"
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="font-serif text-[17px] font-light text-[#F4F2EE]">
                                {meta.label}
                              </span>
                              <span className="font-mono text-[9px] tracking-[0.1em] uppercase text-[#A8A39B]">
                                {meta.subtitle}
                              </span>
                            </div>
                            <p className="mt-1 text-[11px] leading-relaxed text-[#A8A39B]">
                              {meta.description}
                            </p>
                          </div>
                          <span
                            className={`mt-1 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                              active
                                ? "border-[#E6DDD0] bg-[#E6DDD0] text-[#050506]"
                                : "border-white/25"
                            }`}
                          >
                            {active && <Check className="h-2.5 w-2.5" />}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <p className="font-mono text-[10px] tracking-[0.18em] uppercase text-[#A8A39B]">
                    Motion Intensity
                  </p>
                  <div className="mt-2 grid grid-cols-3 gap-1.5">
                    {ANIMATION_INTENSITIES.map((intKey) => {
                      const active = animationIntensity === intKey;
                      return (
                        <button
                          key={intKey}
                          type="button"
                          onClick={() => setAnimationIntensity(intKey)}
                          className={`rounded-xl border py-2 text-[11px] tracking-[0.06em] uppercase transition-all ${
                            active
                              ? "border-[#E6DDD0]/50 bg-[#E6DDD0]/15 text-[#F4F2EE]"
                              : "border-white/10 bg-[#000000] text-[#A8A39B] hover:border-white/25"
                          }`}
                        >
                          {INTENSITY_MULTIPLIERS[intKey].label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <p className="font-mono text-[10px] tracking-[0.18em] uppercase text-[#A8A39B]">
                    Liminal Graphics
                  </p>
                  <div className="mt-2 grid grid-cols-2 gap-2">
                    {(
                      [
                        { key: "fog", label: "Drifting Fog" },
                        { key: "pollen", label: "Dust Motes" },
                        { key: "grain", label: "Film Grain" },
                        { key: "halo", label: "Orbital Halo" },
                      ] as const
                    ).map((opt) => {
                      const enabled = atmosphere[opt.key];
                      return (
                        <button
                          key={opt.key}
                          type="button"
                          onClick={() =>
                            setAtmosphere((prev) => ({
                              ...prev,
                              [opt.key]: !prev[opt.key],
                            }))
                          }
                          className={`flex items-center justify-between rounded-xl border px-3 py-2 text-[11px] transition-all ${
                            enabled
                              ? "border-[#E6DDD0]/40 bg-white/[0.06] text-[#F4F2EE]"
                              : "border-white/10 bg-[#000000] text-[#A8A39B]"
                          }`}
                        >
                          <span>{opt.label}</span>
                          <span
                            className={`h-2 w-2 rounded-full ${
                              enabled ? "bg-[#E6DDD0]" : "bg-white/20"
                            }`}
                          />
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: BACKDROP & WRAPPER STYLE */}
            {rightTab === "style" && (
              <div className="space-y-6">
                <div>
                  <p className="font-mono text-[10px] tracking-[0.18em] uppercase text-[#A8A39B]">
                    Void Backdrop Aura
                  </p>
                  <p className="mt-1 text-[11px] text-[#A8A39B]/80">
                    Always grounded in pure obsidian black with a subtle liminal halo.
                  </p>
                  <div className="mt-3 space-y-2">
                    {BACKDROP_PRESETS.map((bp) => {
                      const meta = BACKDROP_META[bp];
                      const active = backdropPreset === bp;
                      return (
                        <button
                          key={bp}
                          type="button"
                          onClick={() => setBackdropPreset(bp)}
                          className={`flex w-full items-center gap-3 rounded-xl border p-2.5 text-left transition-all ${
                            active
                              ? "border-[#E6DDD0]/50 bg-[#E6DDD0]/[0.08]"
                              : "border-white/[0.09] bg-[#000000] hover:border-white/25"
                          }`}
                        >
                          <span
                            className="h-7 w-7 shrink-0 rounded-full border border-white/20"
                            style={{ backgroundColor: meta.swatch }}
                          />
                          <span className="font-serif text-[16px] font-light text-[#F4F2EE]">
                            {meta.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <p className="font-mono text-[10px] tracking-[0.18em] uppercase text-[#A8A39B]">
                    Wrapper & Ribbon
                  </p>
                  <div className="mt-2.5 space-y-2">
                    {WRAPPER_STYLES.map((ws) => {
                      const meta = WRAPPER_META[ws];
                      const active = wrapperStyle === ws;
                      return (
                        <button
                          key={ws}
                          type="button"
                          onClick={() => setWrapperStyle(ws)}
                          className={`flex w-full items-center justify-between rounded-xl border px-3 py-2.5 text-left transition-all ${
                            active
                              ? "border-[#E6DDD0]/50 bg-[#E6DDD0]/[0.08]"
                              : "border-white/[0.09] bg-[#000000] hover:border-white/25"
                          }`}
                        >
                          <div>
                            <p className="font-serif text-[16px] font-light text-[#F4F2EE]">
                              {meta.label}
                            </p>
                            <p className="text-[10px] text-[#A8A39B]">
                              {meta.description}
                            </p>
                          </div>
                          {active && <Check className="h-3.5 w-3.5 text-[#E6DDD0]" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 3: DEDICATION MESSAGE */}
            {rightTab === "dedication" && (
              <div className="space-y-4">
                <div>
                  <label className="block font-mono text-[10px] tracking-[0.16em] uppercase text-[#A8A39B]">
                    For (Recipient) *
                  </label>
                  <input
                    type="text"
                    maxLength={60}
                    value={recipientName}
                    onChange={(e) => setRecipientName(e.target.value)}
                    placeholder="e.g. Elena"
                    className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#000000] px-3 py-2.5 text-sm text-[#F4F2EE] placeholder:text-[#A8A39B]/50 focus:border-[#E6DDD0]/55 focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block font-mono text-[10px] tracking-[0.16em] uppercase text-[#A8A39B]">
                      From
                    </label>
                    <input
                      type="text"
                      maxLength={60}
                      value={senderName}
                      onChange={(e) => setSenderName(e.target.value)}
                      placeholder="Optional"
                      className="mt-1.5 w-full rounded-xl border border-white/12 bg-[#000000] px-3 py-2 text-sm text-[#F4F2EE] placeholder:text-[#A8A39B]/50 focus:border-[#E6DDD0]/55 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block font-mono text-[10px] tracking-[0.16em] uppercase text-[#A8A39B]">
                      Bouquet Title
                    </label>
                    <input
                      type="text"
                      maxLength={80}
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="Optional"
                      className="mt-1.5 w-full rounded-xl border border-white/12 bg-[#000000] px-3 py-2 text-sm text-[#F4F2EE] placeholder:text-[#A8A39B]/50 focus:border-[#E6DDD0]/55 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between">
                    <label className="font-mono text-[10px] tracking-[0.16em] uppercase text-[#A8A39B]">
                      Mini Message *
                    </label>
                    <span className="font-mono text-[10px] text-[#A8A39B]/70 tabular-nums">
                      {message.length}/400
                    </span>
                  </div>
                  <textarea
                    rows={4}
                    maxLength={400}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Write a quiet note to linger with these flowers..."
                    className="mt-1.5 w-full resize-none rounded-xl border border-white/15 bg-[#000000] px-3 py-2.5 font-serif text-[16px] leading-relaxed text-[#F4F2EE] placeholder:text-[#A8A39B]/50 focus:border-[#E6DDD0]/55 focus:outline-none"
                  />
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {WHISPER_PROMPTS.map((prompt, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setMessage(prompt)}
                        className="rounded-full border border-white/12 bg-white/[0.03] px-2.5 py-1 text-[10px] text-[#A8A39B] transition-colors hover:border-[#E6DDD0]/40 hover:text-[#E6DDD0]"
                      >
                        Whisper {idx + 1}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="font-mono text-[10px] tracking-[0.16em] uppercase text-[#A8A39B]">
                    Card Paper Theme
                  </p>
                  <div className="mt-2 grid grid-cols-2 gap-2">
                    {CARD_THEMES.map((themeKey) => {
                      const meta = CARD_THEME_META[themeKey];
                      const active = cardTheme === themeKey;
                      return (
                        <button
                          key={themeKey}
                          type="button"
                          onClick={() => setCardTheme(themeKey)}
                          className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs transition-all ${
                            active
                              ? "border-[#E6DDD0]/55 bg-white/[0.08] text-[#F4F2EE]"
                              : "border-white/10 bg-[#000000] text-[#A8A39B]"
                          }`}
                        >
                          <span
                            className="h-3 w-3 rounded-full border border-white/25"
                            style={{ backgroundColor: meta.sealColor }}
                          />
                          <span>{meta.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <label className="flex cursor-pointer items-center justify-between rounded-xl border border-white/10 bg-[#000000] px-3 py-2.5">
                  <div>
                    <p className="text-xs text-[#F4F2EE]">
                      Feature in public gallery
                    </p>
                    <p className="text-[10px] text-[#A8A39B]">
                      Uncheck for a private link-only gift
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={isPublic}
                    onChange={(e) => setIsPublic(e.target.checked)}
                    className="h-4 w-4 accent-[#E6DDD0]"
                  />
                </label>

                {/* Live tiny card preview */}
                <DedicationCard
                  recipientName={recipientName || "Elena"}
                  senderName={senderName}
                  message={
                    message || "Your quiet note appears inside the recipient sanctuary."
                  }
                  theme={cardTheme}
                  className="p-4 sm:p-5"
                />
              </div>
            )}
          </div>

          {/* Sticky Bottom Publish Bar */}
          <div className="border-t border-white/[0.08] bg-[#050507] p-3.5">
            {errorMsg && (
              <p className="mb-2.5 rounded-lg border border-rose-500/30 bg-rose-950/35 px-3 py-1.5 text-[11px] text-rose-200">
                {errorMsg}
              </p>
            )}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handlePublish}
                disabled={saving}
                className="flex flex-1 items-center justify-center gap-2 rounded-full bg-[#F4F2EE] py-3 text-[12px] font-medium tracking-[0.12em] uppercase text-[#050506] transition-all hover:bg-[#E6DDD0] disabled:opacity-50"
              >
                {saving ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    <span>Sealing...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>Seal & Share</span>
                  </>
                )}
              </button>
            </div>
            {rightTab !== "dedication" && (
              <button
                type="button"
                onClick={() => setRightTab("dedication")}
                className="mt-2 w-full text-center font-mono text-[10px] tracking-[0.1em] uppercase text-[#A8A39B] transition-colors hover:text-[#E6DDD0]"
              >
                Next: Write Dedication Note →
              </button>
            )}
          </div>
        </aside>
      </div>

      {/* RECIPIENT PREVIEW MODAL */}
      {previewOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-lg"
          onClick={() => setPreviewOpen(false)}
        >
          <div
            className="relative grid w-full max-w-4xl grid-cols-1 overflow-hidden rounded-3xl border border-white/15 bg-[#000000] md:grid-cols-2"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setPreviewOpen(false)}
              className="absolute right-4 top-4 z-30 flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-black/70 text-[#F4F2EE] hover:border-white/45"
              aria-label="Close preview"
            >
              <X className="h-4 w-4" />
            </button>
            <div className="aspect-[4/5] w-full bg-[#000000]">
              <BouquetCanvas
                stems={stems}
                animationMode={animationMode}
                animationIntensity={animationIntensity}
                wrapperStyle={wrapperStyle}
                backdropPreset={backdropPreset}
                atmosphere={atmosphere}
                className="h-full w-full"
              />
            </div>
            <div className="flex flex-col justify-center gap-4 border-t border-white/10 p-6 md:border-l md:border-t-0 md:p-8">
              <p className="font-mono text-[10px] tracking-[0.2em] uppercase text-[#A8A39B]">
                Recipient Preview · {ANIMATION_MODE_META[animationMode].label}
              </p>
              <DedicationCard
                recipientName={recipientName || "Someone Dear"}
                senderName={senderName}
                title={title}
                message={
                  message || "Your quiet dedication will linger softly beside your bouquet."
                }
                theme={cardTheme}
              />
              <button
                type="button"
                onClick={() => {
                  setPreviewOpen(false);
                  handlePublish();
                }}
                className="mt-2 inline-flex items-center justify-center gap-2 rounded-full bg-[#F4F2EE] py-3 text-[12px] font-medium tracking-[0.12em] uppercase text-[#050506] hover:bg-[#E6DDD0]"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>Seal & Create Share Link</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SEALED & SHAREABLE LINK MODAL */}
      {sealedResult && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/88 p-4 backdrop-blur-xl">
          <div className="relative w-full max-w-md overflow-hidden rounded-3xl border border-[#E6DDD0]/30 bg-[#08080A] p-7 text-center shadow-[0_0_80px_rgba(230,221,208,0.08)]">
            <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full border border-[#E6DDD0]/40 bg-[#E6DDD0]/10 text-[#E6DDD0]">
              <Sparkles className="h-6 w-6" />
            </div>

            <p className="font-mono text-[10px] tracking-[0.22em] uppercase text-[#A8A39B]">
              Bouquet Sealed
            </p>
            <h2 className="mt-1.5 font-serif text-3xl font-light text-[#F4F2EE]">
              Ready for {sealedResult.bouquet.recipientName}
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-[#A8A39B]">
              Share this private living link. When opened, your wax seal invites them to bloom the bouquet in the dark.
            </p>

            <div className="mt-6 flex items-center gap-2 rounded-2xl border border-white/15 bg-[#000000] p-2">
              <input
                type="text"
                readOnly
                value={fullShareUrl}
                className="min-w-0 flex-1 bg-transparent px-2 font-mono text-[11px] text-[#E6DDD0] focus:outline-none"
              />
              <button
                type="button"
                onClick={handleCopyLink}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-[#F4F2EE] px-3.5 py-2 text-[11px] font-medium uppercase tracking-[0.08em] text-[#050506] transition-colors hover:bg-[#E6DDD0]"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>

            <div className="mt-5 flex flex-col gap-2.5 sm:flex-row">
              <Link
                href={sealedResult.sharePath}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-full border border-[#E6DDD0]/45 bg-[#E6DDD0]/12 py-3 text-[11px] font-medium tracking-[0.12em] uppercase text-[#F4F2EE] transition-colors hover:bg-[#E6DDD0]/22"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                <span>Open Gift View</span>
              </Link>
              <button
                type="button"
                onClick={() => {
                  setSealedResult(null);
                  setRecipientName("");
                  setMessage("");
                  setTitle("");
                }}
                className="inline-flex flex-1 items-center justify-center rounded-full border border-white/15 py-3 text-[11px] font-medium tracking-[0.12em] uppercase text-[#A8A39B] transition-colors hover:border-white/35 hover:text-[#F4F2EE]"
              >
                Compose Another
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
