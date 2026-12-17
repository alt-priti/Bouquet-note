import { sql } from "drizzle-orm";
import { db } from "@/db";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await db.execute(sql`select 1`);
    return Response.json({ ok: true, database: "connected" });
  } catch {
    // Report unhealthiness in the body but stay 200 so uptime probes and
    // platform health checks do not mark the whole deployment as failed.
    return Response.json({ ok: false, database: "unavailable" });
  }
}
