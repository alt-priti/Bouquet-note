"use client";

import type { PublicBouquetDTO } from "./bouquet-types";

/**
 * Browser-local persistence for the frontend-only mode. Bouquets composed
 * without a configured database live in localStorage so the Studio, Archive,
 * and share links all work on a fully static deployment.
 */

const STORAGE_KEY = "nocturne.local.bouquets.v1";
const HEARTS_KEY = "nocturne.local.hearts.v1";
const MAX_LOCAL_BOUQUETS = 40;

function readAll(): PublicBouquetDTO[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as PublicBouquetDTO[]) : [];
  } catch {
    return [];
  }
}

function writeAll(items: PublicBouquetDTO[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(items.slice(0, MAX_LOCAL_BOUQUETS))
    );
  } catch {
    // Storage full or unavailable — silently skip persistence.
  }
}

export function listLocalBouquets(): PublicBouquetDTO[] {
  return readAll().sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function getLocalBouquet(slug: string): PublicBouquetDTO | null {
  return readAll().find((b) => b.slug === slug) ?? null;
}

export function saveLocalBouquet(dto: PublicBouquetDTO): void {
  const items = readAll().filter((b) => b.slug !== dto.slug);
  items.unshift(dto);
  writeAll(items);
}

export function deleteLocalBouquet(slug: string): void {
  writeAll(readAll().filter((b) => b.slug !== slug));
}

/* ----------------------- Local heart reactions ----------------------- */

interface HeartState {
  hearted: boolean;
}

function readHearts(): Record<string, HeartState> {
  if (typeof window === "undefined") return {};
  try {
    return JSON.parse(window.localStorage.getItem(HEARTS_KEY) ?? "{}") as Record<
      string,
      HeartState
    >;
  } catch {
    return {};
  }
}

export function getLocalHearted(slug: string): boolean {
  return readHearts()[slug]?.hearted ?? false;
}

export function setLocalHearted(slug: string, hearted: boolean): void {
  if (typeof window === "undefined") return;
  try {
    const hearts = readHearts();
    hearts[slug] = { hearted };
    window.localStorage.setItem(HEARTS_KEY, JSON.stringify(hearts));
  } catch {
    // Ignore persistence failures.
  }
}
