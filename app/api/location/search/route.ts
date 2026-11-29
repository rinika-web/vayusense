import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  try {
    const query = request.nextUrl.searchParams.get("q")?.trim();

    if (!query || query.length < 2) {
      return NextResponse.json(
        { error: "Please enter at least 2 characters." },
        { status: 400 }
      );
    }

    const url = new URL(
      "https://geocoding-api.open-meteo.com/v1/search"
    );

    url.searchParams.set("name", query);
    url.searchParams.set("count", "5");
    url.searchParams.set("language", "en");
    url.searchParams.set("format", "json");

    const response = await fetch(url.toString(), {
      next: { revalidate: 3600 },
    });

    if (!response.ok) {
      return NextResponse.json(
        { error: "Location service is temporarily unavailable." },
        { status: 502 }
      );
    }

    const data = await response.json();

    const locations = (data.results ?? []).map(
      (location: {
        id: number;
        name: string;
        latitude: number;
        longitude: number;
        country?: string;
        admin1?: string;
        timezone?: string;
      }) => ({
        id: location.id,
        name: location.name,
        latitude: location.latitude,
        longitude: location.longitude,
        country: location.country ?? "",
        state: location.admin1 ?? "",
        timezone: location.timezone ?? "",
      })
    );

    return NextResponse.json({ locations });
  } catch {
    return NextResponse.json(
      { error: "Unable to search locations. Please try again." },
      { status: 500 }
    );
  }
}