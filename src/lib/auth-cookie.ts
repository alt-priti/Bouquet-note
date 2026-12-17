import crypto from "crypto";
import { cookies } from "next/headers";

export const CREATOR_COOKIE_NAME = "nocturne_creator";

export function hashToken(rawToken: string): string {
  return crypto.createHash("sha256").update(rawToken).digest("hex");
}

export async function getExistingCreatorTokenHash(): Promise<string | null> {
  const store = await cookies();
  const raw = store.get(CREATOR_COOKIE_NAME)?.value;
  if (!raw || raw.length < 16) return null;
  return hashToken(raw);
}

export function generateCreatorToken(): { raw: string; hash: string } {
  const raw = crypto.randomBytes(24).toString("hex");
  return { raw, hash: hashToken(raw) };
}
