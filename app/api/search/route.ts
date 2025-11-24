import { NextRequest, NextResponse } from "next/server";
import { search } from "@/lib/discovery/google";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { city, radiusKm, query } = body;

    if (!city || !radiusKm) {
      return NextResponse.json(
        { error: "City and radiusKm are required" },
        { status: 400 }
      );
    }

    const result = await search({
      city,
      radiusKm: Number(radiusKm),
      query: query || undefined,
    });

    return NextResponse.json(result);
  } catch (error) {
    console.error("Search error:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Failed to search. Please check your API key and ensure the Geocoding API and Places API (New) are enabled.",
      },
      { status: 500 }
    );
  }
}

