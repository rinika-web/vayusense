import type { ForecastIntelligence } from "@/lib/forecast-intelligence";

type AirQualityForecastProps = {
  forecast: ForecastIntelligence | null;
};

function formatHour(time: string): string {
  const timePart = time.split("T")[1];

  if (!timePart) {
    return time;
  }

  const [hourString, minute] = timePart.split(":");

  const hour = Number(hourString);

  if (!Number.isFinite(hour)) {
    return time;
  }

  const period = hour >= 12 ? "PM" : "AM";
  const displayHour = hour % 12 || 12;

  return `${displayHour}:${minute} ${period}`;
}

function getTrendLabel(
  trend: ForecastIntelligence["trend"]
): string {
  switch (trend) {
    case "rising":
      return "Air quality may worsen";

    case "falling":
      return "Air quality may improve";

    case "stable":
      return "Air quality may remain stable";

    default:
      return "Trend unavailable";
  }
}

function getTrendColor(
  trend: ForecastIntelligence["trend"]
): string {
  switch (trend) {
    case "rising":
      return "text-red-600 bg-red-50";

    case "falling":
      return "text-green-700 bg-green-50";

    case "stable":
      return "text-amber-700 bg-amber-50";

    default:
      return "text-gray-600 bg-gray-100";
  }
}

function getAqiColor(aqi: number): string {
  if (aqi <= 50) {
    return "text-green-700 bg-green-50";
  }

  if (aqi <= 100) {
    return "text-yellow-700 bg-yellow-50";
  }

  if (aqi <= 150) {
    return "text-orange-700 bg-orange-50";
  }

  if (aqi <= 200) {
    return "text-red-700 bg-red-50";
  }

  if (aqi <= 300) {
    return "text-purple-700 bg-purple-50";
  }

  return "text-rose-900 bg-rose-100";
}

export default function AirQualityForecast({
  forecast,
}: AirQualityForecastProps) {
  if (!forecast || !forecast.available) {
    return (
      <section
        id="air-quality-forecast"
        className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm"
      >
        <div className="mb-3 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-green-50 text-xl">
            📈
          </div>

          <div>
            <h2 className="text-lg font-semibold text-gray-900">
              Air Quality Forecast
            </h2>

            <p className="text-sm text-gray-500">
              Expected pollution levels over the next 24 hours
            </p>
          </div>
        </div>

        <p className="text-sm text-gray-600">
          Forecast data is currently unavailable. Select a location or
          try again later.
        </p>
      </section>
    );
  }

  return (
    <section
      id="air-quality-forecast"
      className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm"
    >
      {/* Header */}
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-green-50 text-xl">
            📈
          </div>

          <div>
            <h2 className="text-lg font-semibold text-gray-900">
              Air Quality Forecast
            </h2>

            <p className="text-sm text-gray-500">
              The next 24 hours
            </p>
          </div>
        </div>

        <span className="w-fit rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700">
          Modelled forecast
        </span>
      </div>

      {/* Forecast summary */}
      <div className="mb-6 grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl bg-gray-50 p-4">
          <p className="text-sm text-gray-500">
            Forecast coverage
          </p>

          <p className="mt-1 text-2xl font-semibold text-gray-900">
            {forecast.next24Hours} hours
          </p>

          <p className="mt-1 text-xs text-gray-500">
            Available forecast timestamps
          </p>
        </div>

        <div className="rounded-xl bg-gray-50 p-4">
          <p className="text-sm text-gray-500">
            Expected trend
          </p>

          <span
            className={`mt-2 inline-flex rounded-full px-3 py-1.5 text-sm font-medium ${getTrendColor(
              forecast.trend
            )}`}
          >
            {getTrendLabel(forecast.trend)}
          </span>
        </div>
      </div>

      {/* Relatively lower AQI hours */}
      <div>
        <div className="mb-4">
          <h3 className="font-semibold text-gray-900">
            Relatively lower pollution hours
          </h3>

          <p className="mt-1 text-sm text-gray-500">
            The five hours with the lowest forecast US AQI in the
            available next-24-hour period.
          </p>
        </div>

        {forecast.relativelyLowerAqiHours.length === 0 ? (
          <p className="rounded-xl bg-gray-50 p-4 text-sm text-gray-600">
            No suitable forecast timestamps are available.
          </p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {forecast.relativelyLowerAqiHours.map((hour) => (
              <div
                key={hour.time}
                className="rounded-xl border border-gray-100 p-4"
              >
                <p className="text-sm font-medium text-gray-700">
                  {formatHour(hour.time)}
                </p>

                <div className="mt-3">
                  <span
                    className={`inline-flex rounded-lg px-3 py-1.5 text-lg font-bold ${getAqiColor(
                      hour.usAqi
                    )}`}
                  >
                    {hour.usAqi}
                  </span>

                  <p className="mt-2 text-xs text-gray-500">
                    US AQI
                  </p>
                </div>

                <p className="mt-3 text-xs font-medium text-gray-700">
                  {hour.category}
                </p>

                <div className="mt-3 border-t border-gray-100 pt-3">
                  <p className="text-xs text-gray-500">
                    PM2.5
                  </p>

                  <p className="mt-1 text-sm font-semibold text-gray-800">
                    {hour.pm25 !== null
                      ? `${hour.pm25.toFixed(1)} µg/m³`
                      : "--"}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Explanation */}
      <div className="mt-6 rounded-xl border border-amber-100 bg-amber-50 p-4">
        <div className="flex gap-3">
          <span className="text-lg">ℹ️</span>

          <div>
            <h4 className="text-sm font-semibold text-amber-900">
              How to interpret this forecast
            </h4>

            <p className="mt-1 text-sm leading-relaxed text-amber-800">
              These are relatively lower-pollution hours, not
              guaranteed safe periods. Forecasts are estimates and
              actual conditions can change. Consider the AQI level,
              activity intensity, exposure duration and individual
              circumstances before planning outdoor activities.
            </p>
          </div>
        </div>
      </div>

      {/* Data transparency */}
      <p className="mt-4 text-xs leading-relaxed text-gray-400">
        Data type: Modelled hourly forecast. AQI scale: US AQI.
        PM2.5 values are shown separately in µg/m³. This forecast
        does not represent a direct measurement at your location.
      </p>
    </section>
  );
}