import { NextRequest, NextResponse } from "next/server";
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);

    const latitude = Number(searchParams.get("latitude"));
    const longitude = Number(searchParams.get("longitude"));

    // Validate coordinates
    if (
      !Number.isFinite(latitude) ||
      !Number.isFinite(longitude) ||
      latitude < -90 ||
      latitude > 90 ||
      longitude < -180 ||
      longitude > 180
    ) {
      return NextResponse.json(
        { error: "Valid latitude and longitude are required." },
        { status: 400 }
      );
    }

    const params = new URLSearchParams({
      latitude: String(latitude),
      longitude: String(longitude),

      current: [
        "temperature_2m",
        "relative_humidity_2m",
        "apparent_temperature",
        "weather_code",
        "wind_speed_10m",
        "wind_direction_10m",
        "wind_gusts_10m",
        "visibility",
        "cloud_cover",
      ].join(","),

      temperature_unit: "celsius",
      wind_speed_unit: "kmh",
      timezone: "auto",
    });

    const apiUrl = `https://api.open-meteo.com/v1/forecast?${params.toString()}`;

    const response = await fetch(apiUrl, {
      next: { revalidate: 900 },
    });

    if (!response.ok) {
      throw new Error("Weather provider request failed.");
    }

    const data = await response.json();

    return NextResponse.json({
      location: {
        latitude,
        longitude,
      },

      modelGrid: {
        latitude: data.latitude,
        longitude: data.longitude,
        elevation: data.elevation,
      },

      current: data.current,

      units: data.current_units,

      metadata: {
        source: "Open-Meteo Weather API",
        provider: "Open-Meteo",
        dataType: "Modelled weather data",
        timezone: data.timezone,
        timestamp: data.current.time,
      },
    });
  } catch (error) {
    console.error("Weather API error:", error);

    return NextResponse.json(
      { error: "Unable to retrieve weather information." },
      { status: 500 }
    );
  }
}