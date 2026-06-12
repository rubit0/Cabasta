import { NextRequest, NextResponse } from "next/server";
import {
  getProperties,
  parsePropertyFilters,
  serializeProperty,
} from "@/lib/properties";

export async function GET(request: NextRequest) {
  try {
    const filters = parsePropertyFilters(request.nextUrl.searchParams);
    const properties = await getProperties(filters);

    return NextResponse.json({
      count: properties.length,
      data: properties.map(serializeProperty),
    });
  } catch (error) {
    console.error("GET /api/properties failed:", error);
    return NextResponse.json(
      { error: "Failed to fetch properties" },
      { status: 500 },
    );
  }
}
