import { NextRequest, NextResponse } from "next/server";
import { runDailyBoeSync } from "@/lib/boe/sync";

function isAuthorized(request: NextRequest): boolean {
  const cronSecret = process.env.CRON_SECRET;

  if (!cronSecret) {
    return process.env.NODE_ENV === "development";
  }

  const authHeader = request.headers.get("authorization");
  return authHeader === `Bearer ${cronSecret}`;
}

export async function GET(request: NextRequest) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const result = await runDailyBoeSync({
      requestDelayMs: Number(process.env.SYNC_DELAY_MS ?? 200),
    });

    return NextResponse.json({ data: result });
  } catch (error) {
    console.error("GET /api/cron/sync-boe failed:", error);
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Daily BOE sync failed",
      },
      { status: 500 },
    );
  }
}

export const maxDuration = 300;
