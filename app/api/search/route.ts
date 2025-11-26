import { NextRequest, NextResponse } from "next/server";
import { search } from "@/lib/discovery/google";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { city, lat, lng, radiusKm, query, maxResultCount } = body;

    // Accept either city OR coordinates
    if ((!city && (lat === undefined || lng === undefined)) || !radiusKm) {
      return NextResponse.json(
        { error: "Either city or lat/lng, and radiusKm are required" },
        { status: 400 }
      );
    }

    const result = await search({
      city: city || undefined,
      lat: lat !== undefined ? Number(lat) : undefined,
      lng: lng !== undefined ? Number(lng) : undefined,
      radiusKm: Number(radiusKm),
      query: query || undefined,
      maxResultCount: maxResultCount ? Number(maxResultCount) : undefined,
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
