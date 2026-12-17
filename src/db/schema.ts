import {
  pgTable,
  uuid,
  text,
  boolean,
  integer,
  jsonb,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import type { AtmosphereConfig, PlacedStem } from "@/lib/bouquet-types";

export const bouquets = pgTable("bouquets", {
  id: uuid("id").defaultRandom().primaryKey(),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull().default("Untitled Nocturne"),
  recipientName: text("recipient_name").notNull(),
  senderName: text("sender_name").notNull().default(""),
  message: text("message").notNull(),
  cardTheme: text("card_theme").notNull().default("obsidian"),
  wrapperStyle: text("wrapper_style").notNull().default("organza"),
  backdropPreset: text("backdrop_preset").notNull().default("void"),
  animationMode: text("animation_mode").notNull().default("sway"),
  animationIntensity: text("animation_intensity").notNull().default("balanced"),
  atmosphereJson: jsonb("atmosphere_json")
    .$type<AtmosphereConfig>()
    .notNull()
    .default({ fog: true, pollen: true, grain: true, halo: true }),
  stemsJson: jsonb("stems_json").$type<PlacedStem[]>().notNull(),
  isPublic: boolean("is_public").notNull().default(true),
  isFeatured: boolean("is_featured").notNull().default(false),
  creatorTokenHash: text("creator_token_hash"),
  viewCount: integer("view_count").notNull().default(0),
  heartCount: integer("heart_count").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const bouquetReactions = pgTable(
  "bouquet_reactions",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    bouquetId: uuid("bouquet_id")
      .notNull()
      .references(() => bouquets.id, { onDelete: "cascade" }),
    visitorTokenHash: text("visitor_token_hash").notNull(),
    emoji: text("emoji").notNull().default("heart"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    uniqueIndex("bouquet_reactions_bouquet_visitor_idx").on(
      table.bouquetId,
      table.visitorTokenHash
    ),
  ]
);

export type BouquetRow = typeof bouquets.$inferSelect;
export type NewBouquetRow = typeof bouquets.$inferInsert;
