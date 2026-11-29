import { NextRequest, NextResponse } from "next/server";

type CurrentAirQuality = {
  time: string;
  interval: number;
  us_aqi?: number | null;
  european_aqi?: number | null;
  pm2_5?: number | null;
  pm10?: number | null;
  nitrogen_dioxide?: number | null;
  sulphur_dioxide?: number | null;
  carbon_monoxide?: number | null;
  ozone?: number | null;
};

type HourlyAirQuality = {
  time: string[];
  us_aqi?: (number | null)[];
  european_aqi?: (number | null)[];
  pm2_5?: (number | null)[];
  pm10?: (number | null)[];
  nitrogen_dioxide?: (number | null)[];
  sulphur_dioxide?: (number | null)[];
  carbon_monoxide?: (number | null)[];
  ozone?: (number | null)[];
};

type OpenMeteoResponse = {
  latitude: number;
  longitude: number;
  elevation: number;
  timezone: string;

  current?: CurrentAirQuality;
  hourly?: HourlyAirQuality;

  current_units?: Record<string, string>;
  hourly_units?: Record<string, string>;
};

export async function GET(request: NextRequest) {
  try {
    const latitude = Number(
      request.nextUrl.searchParams.get("latitude")
    );

    const longitude = Number(
      request.nextUrl.searchParams.get("longitude")
    );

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

    const url = new URL(
      "https://air-quality-api.open-meteo.com/v1/air-quality"
    );

    url.searchParams.set("latitude", String(latitude));
    url.searchParams.set("longitude", String(longitude));

    const pollutants = [
      "us_aqi",
      "european_aqi",
      "pm2_5",
      "pm10",
      "nitrogen_dioxide",
      "sulphur_dioxide",
      "carbon_monoxide",
      "ozone",
    ];

    url.searchParams.set("current", pollutants.join(","));

    url.searchParams.set("hourly", pollutants.join(","));

    url.searchParams.set("forecast_hours", "48");

    url.searchParams.set("timezone", "auto");

    const response = await fetch(url.toString(), {
      next: { revalidate: 900 },
    });

    if (!response.ok) {
      return NextResponse.json(
        { error: "Air-quality service is temporarily unavailable." },
        { status: 502 }
      );
    }

    const data: OpenMeteoResponse = await response.json();

    if (!data.current) {
      return NextResponse.json(
        {
          error: "No current air-quality data is available for this location.",
        },
        { status: 404 }
      );
    }

    if (!data.hourly?.time?.length) {
      return NextResponse.json(
        {
          error: "Hourly air-quality forecast is unavailable for this location.",
        },
        { status: 502 }
      );
    }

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
      currentUnits: data.current_units,

      hourly: data.hourly,
      hourlyUnits: data.hourly_units,

      metadata: {
        source: "Open-Meteo Air Quality API",
        provider: "Copernicus Atmosphere Monitoring Service (CAMS)",
        dataType: "Modelled estimate",
        forecastType: "Hourly forecast",
        forecastHours: 48,
        timestamp: data.current.time,
        timezone: data.timezone,
      },
    });
  } catch (error) {
    console.error("Air quality API error:", error);

    return NextResponse.json(
      {
        error: "Unable to retrieve air-quality data. Please try again.",
      },
      { status: 500 }
    );
  }
}