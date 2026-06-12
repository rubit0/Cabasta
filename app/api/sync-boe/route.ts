import { NextRequest, NextResponse } from "next/server";
import { syncBoeAuctions } from "@/lib/boe/sync";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => ({}));

    const result = await syncBoeAuctions({
      maxPages: typeof body.maxPages === "number" ? body.maxPages : 3,
      pageSize: typeof body.pageSize === "number" ? body.pageSize : 50,
      maxItems: typeof body.maxItems === "number" ? body.maxItems : undefined,
      provinceCode:
        typeof body.provinceCode === "string" ? body.provinceCode : undefined,
      updateExisting: body.updateExisting === true,
      fullSync: body.fullSync === true,
      reconcile: body.reconcile === true,
      requestDelayMs:
        typeof body.requestDelayMs === "number" ? body.requestDelayMs : 250,
    });

    return NextResponse.json({ data: result });
  } catch (error) {
    console.error("POST /api/sync-boe failed:", error);
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "BOE sync failed",
      },
      { status: 500 },
    );
  }
}

export async function GET() {
  return NextResponse.json({
    message: "POST to this endpoint to sync BOE property auctions.",
    cron: {
      path: "/api/cron/sync-boe",
      schedule: "Daily at 06:00 UTC (see vercel.json)",
      requires: "CRON_SECRET env var on Vercel",
    },
    defaults: {
      maxPages: 3,
      pageSize: 50,
      requestDelayMs: 250,
    },
    examples: {
      incremental: {
        maxPages: 5,
        maxItems: 100,
        provinceCode: "28",
      },
      fullWithCleanup: {
        fullSync: true,
        reconcile: true,
        updateExisting: true,
      },
    },
  });
}

export const maxDuration = 300;
