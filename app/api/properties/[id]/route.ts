import { NextRequest, NextResponse } from "next/server";
import { getPropertyById, serializeProperty } from "@/lib/properties";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const property = await getPropertyById(id);

    if (!property) {
      return NextResponse.json({ error: "Property not found" }, { status: 404 });
    }

    return NextResponse.json({ data: serializeProperty(property) });
  } catch (error) {
    console.error("GET /api/properties/[id] failed:", error);
    return NextResponse.json(
      { error: "Failed to fetch property" },
      { status: 500 },
    );
  }
}
