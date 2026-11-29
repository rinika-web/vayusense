export type HourlyAirQuality = {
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

export type ForecastHour = {
  time: string;
  usAqi: number;
  pm25: number | null;
  category: string;
};

export type ForecastIntelligence = {
  available: boolean;
  message: string;
  trend: "rising" | "falling" | "stable" | "unavailable";
  next24Hours: number;
  relativelyLowerAqiHours: ForecastHour[];
};

function getAqiCategory(aqi: number): string {
  if (aqi <= 50) return "Good";
  if (aqi <= 100) return "Moderate";
  if (aqi <= 150) return "Unhealthy for Sensitive Groups";
  if (aqi <= 200) return "Unhealthy";
  if (aqi <= 300) return "Very Unhealthy";

  return "Hazardous";
}

export function getForecastIntelligence(
  hourly: HourlyAirQuality,
  referenceTime: string
): ForecastIntelligence {
  const unavailableResult: ForecastIntelligence = {
    available: false,
    message: "Hourly air-quality forecast is unavailable.",
    trend: "unavailable",
    next24Hours: 0,
    relativelyLowerAqiHours: [],
  };

  if (!hourly?.time?.length || !referenceTime) {
    return unavailableResult;
  }

  const futureHours = hourly.time
    .map((time, index) => ({
      time,
      usAqi: hourly.us_aqi?.[index],
      pm25: hourly.pm2_5?.[index],
    }))
    .filter(
      (hour) =>
        hour.time > referenceTime &&
        typeof hour.usAqi === "number" &&
        Number.isFinite(hour.usAqi)
    )
    .slice(0, 24);

  if (futureHours.length === 0) {
    return unavailableResult;
  }

  const validHours: ForecastHour[] = futureHours.map((hour) => ({
    time: hour.time,
    usAqi: hour.usAqi as number,
    pm25:
      typeof hour.pm25 === "number" &&
      Number.isFinite(hour.pm25)
        ? hour.pm25
        : null,
    category: getAqiCategory(hour.usAqi as number),
  }));

  const firstAqi = validHours[0].usAqi;
  const lastAqi = validHours[validHours.length - 1].usAqi;

  let trend: ForecastIntelligence["trend"] = "stable";

  if (lastAqi - firstAqi > 5) {
    trend = "rising";
  } else if (firstAqi - lastAqi > 5) {
    trend = "falling";
  }

  const relativelyLowerAqiHours = [...validHours]
    .sort((a, b) => a.usAqi - b.usAqi)
    .slice(0, 5);

  return {
    available: true,
    message:
      "These are relatively lower forecast AQI hours within the next 24 hours. They are not guaranteed safe periods.",
    trend,
    next24Hours: validHours.length,
    relativelyLowerAqiHours,
  };
}