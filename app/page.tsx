"use client";

import { useEffect, useState } from "react";

import Sidebar from "@/components/layout/Sidebar";
import Header from "@/components/layout/Header";

import FamilyAirCare from "@/components/dashboard/FamilyAirCare";
import IndoorAirAdvisor from "@/components/dashboard/IndoorAirAdvisor";
import DailyRoutinePlanner from "@/components/dashboard/DailyRoutinePlanner";
import ImpactTracker from "@/components/dashboard/ImpactTracker";
import AirQualityForecast from "@/components/dashboard/AirQualityForecast";

import AssistantChat from "@/components/assistant/AssistantChat";

import { getAirIntelligence } from "@/lib/air-intelligence";
import { getPollutantInsights } from "@/lib/pollutant-intelligence";
import { getWeatherDescription } from "@/lib/weather-intelligence";
import { getForecastIntelligence } from "@/lib/forecast-intelligence";

// ==========================================
// TYPES
// ==========================================

type Location = {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  country: string;
  state: string;
  timezone: string;
};

type AirQualityData = {
  location: {
    latitude: number;
    longitude: number;
  };

  modelGrid: {
    latitude: number;
    longitude: number;
    elevation: number;
  };

  current: {
    time: string;
    interval: number;
    us_aqi?: number;
    european_aqi?: number;
    pm2_5?: number;
    pm10?: number;
    nitrogen_dioxide?: number;
    sulphur_dioxide?: number;
    carbon_monoxide?: number;
    ozone?: number;
  };

  hourly: {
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

  units: Record<string, string>;

  metadata: {
    source: string;
    provider: string;
    dataType: string;
    forecastType: string;
    forecastHours: number;
    timestamp: string;
    timezone: string;
  };
};

type WeatherData = {
  current: {
    time: string;
    temperature_2m?: number;
    relative_humidity_2m?: number;
    apparent_temperature?: number;
    weather_code?: number;
    wind_speed_10m?: number;
    wind_direction_10m?: number;
    wind_gusts_10m?: number;
    visibility?: number;
    cloud_cover?: number;
  };

  units: Record<string, string>;

  metadata: {
    source: string;
    provider: string;
    dataType: string;
    timezone: string;
    timestamp: string;
  };

  modelGrid: {
    latitude: number;
    longitude: number;
    elevation: number;
  };
};

// ==========================================
// HELPER FUNCTIONS
// ==========================================

function formatValue(value?: number, decimals = 1) {
  if (
    value === undefined ||
    value === null ||
    !Number.isFinite(value)
  ) {
    return "--";
  }

  return value.toFixed(decimals);
}

function getWindDirection(degrees?: number) {
  if (
    degrees === undefined ||
    degrees === null ||
    !Number.isFinite(degrees)
  ) {
    return "--";
  }

  const directions = [
    "N",
    "NNE",
    "NE",
    "ENE",
    "E",
    "ESE",
    "SE",
    "SSE",
    "S",
    "SSW",
    "SW",
    "WSW",
    "W",
    "WNW",
    "NW",
    "NNW",
  ];

  return directions[
    Math.round(
      (((degrees % 360) + 360) % 360) / 22.5
    ) % 16
  ];
}

// ==========================================
// MAIN DASHBOARD
// ==========================================

export default function Home() {
  // ==========================================
  // LOCATION STATE
  // ==========================================

  const [selectedLocation, setSelectedLocation] =
    useState<Location | null>(null);

  // ==========================================
  // AIR QUALITY STATE
  // ==========================================

  const [airQuality, setAirQuality] =
    useState<AirQualityData | null>(null);

  const [airLoading, setAirLoading] = useState(false);
  const [airError, setAirError] = useState("");

  // ==========================================
  // WEATHER STATE
  // ==========================================

  const [weather, setWeather] =
    useState<WeatherData | null>(null);

  const [weatherLoading, setWeatherLoading] = useState(false);
  const [weatherError, setWeatherError] = useState("");

  // ==========================================
  // FETCH AIR QUALITY
  // ==========================================

  useEffect(() => {
    if (!selectedLocation) return;

    const location = selectedLocation;
    const controller = new AbortController();

    async function fetchAirQuality() {
      try {
        setAirLoading(true);
        setAirError("");
        setAirQuality(null);

        const params = new URLSearchParams({
          latitude: String(location.latitude),
          longitude: String(location.longitude),
        });

        const response = await fetch(
          `/api/air-quality?${params.toString()}`,
          {
            signal: controller.signal,
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.error || "Unable to fetch air-quality data."
          );
        }

        setAirQuality(data);
      } catch (error) {
        if (
          error instanceof Error &&
          error.name !== "AbortError"
        ) {
          setAirError(error.message);
          setAirQuality(null);
        }
      } finally {
        if (!controller.signal.aborted) {
          setAirLoading(false);
        }
      }
    }

    fetchAirQuality();

    return () => {
      controller.abort();
    };
  }, [selectedLocation]);

  // ==========================================
  // FETCH WEATHER
  // ==========================================

  useEffect(() => {
    if (!selectedLocation) return;

    const location = selectedLocation;
    const controller = new AbortController();

    async function fetchWeather() {
      try {
        setWeatherLoading(true);
        setWeatherError("");
        setWeather(null);

        const params = new URLSearchParams({
          latitude: String(location.latitude),
          longitude: String(location.longitude),
        });

        const response = await fetch(
          `/api/weather?${params.toString()}`,
          {
            signal: controller.signal,
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.error || "Unable to fetch weather data."
          );
        }

        setWeather(data);
      } catch (error) {
        if (
          error instanceof Error &&
          error.name !== "AbortError"
        ) {
          setWeatherError(error.message);
          setWeather(null);
        }
      } finally {
        if (!controller.signal.aborted) {
          setWeatherLoading(false);
        }
      }
    }

    fetchWeather();

    return () => {
      controller.abort();
    };
  }, [selectedLocation]);

  // ==========================================
  // INTELLIGENCE ENGINES
  // ==========================================

  const airIntelligence = getAirIntelligence(
    airQuality?.current.us_aqi
  );

  const pollutantInsights = getPollutantInsights(
    airQuality?.current ?? {}
  );

  const forecastIntelligence = airQuality?.hourly
    ? getForecastIntelligence(
        airQuality.hourly,
        airQuality.current.time
      )
    : null;

  const aqiLevelStyles: Record<string, string> = {
    good: "bg-green-50 text-green-700",
    moderate: "bg-yellow-50 text-yellow-700",
    sensitive: "bg-orange-50 text-orange-700",
    unhealthy: "bg-red-50 text-red-700",
    "very-unhealthy": "bg-purple-50 text-purple-700",
    hazardous: "bg-red-900 text-white",
    unknown: "bg-surface-secondary text-text-secondary",
  };

  // ==========================================
  // DASHBOARD UI
  // ==========================================

  return (
    <div className="flex min-h-screen bg-background">

      {/* SIDEBAR */}

      <Sidebar />

      <div className="flex min-w-0 flex-1 flex-col">

        {/* HEADER */}

        <Header
          selectedLocation={selectedLocation}
          onLocationSelect={setSelectedLocation}
        />

        <main
          id="dashboard"
          className="flex-1 scroll-smooth p-5 md:p-8"
        >

          {/* ==================================
              1. WELCOME
          ================================== */}

          <section className="mb-8">

            <p className="text-sm font-medium text-primary">
              YOUR PERSONAL CLEAN AIR ASSISTANT
            </p>

            <h1 className="mt-2 text-2xl font-bold tracking-tight text-foreground md:text-3xl">
              Good day! Let&apos;s understand your air.
            </h1>

            <p className="mt-2 max-w-2xl text-sm text-text-secondary md:text-base">
              Monitor air quality, protect your family, and
              make smarter decisions for a cleaner environment.
            </p>

          </section>

          {/* ==================================
              2. LOCATION STATUS
          ================================== */}

          <section className="mb-6 rounded-xl border border-border bg-white p-4">

            {!selectedLocation && (
              <div>
                <p className="font-semibold text-foreground">
                  Select your location
                </p>

                <p className="mt-1 text-sm text-text-secondary">
                  Choose a city using the location search above
                  to view its environmental information.
                </p>
              </div>
            )}

            {selectedLocation && airLoading && (
              <p className="text-sm text-text-secondary">
                Fetching air-quality data for{" "}
                <span className="font-semibold text-foreground">
                  {selectedLocation.name}
                </span>
                ...
              </p>
            )}

            {airError && (
              <p className="text-sm text-danger">
                Unable to load air-quality data: {airError}
              </p>
            )}

            {airQuality && !airLoading && (
              <div className="flex flex-wrap items-center justify-between gap-3">

                <div>
                  <p className="text-sm font-semibold text-primary">
                    Air-quality data successfully received
                  </p>

                  <p className="mt-1 text-xs text-text-secondary">
                    Location: {selectedLocation?.name},{" "}
                    {selectedLocation?.state}
                  </p>
                </div>

                <span className="rounded-full bg-primary-light px-3 py-1 text-xs font-medium text-primary">
                  {airQuality.metadata.dataType}
                </span>

              </div>
            )}

          </section>

          {/* ==================================
              3. AIR QUALITY OVERVIEW
          ================================== */}

          <section
            id="air-quality"
            className="mb-8 scroll-mt-6"
          >

            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">

              <div>
                <h2 className="text-lg font-bold text-foreground">
                  Air Quality Overview
                </h2>

                <p className="text-sm text-text-secondary">
                  Current atmospheric conditions
                </p>
              </div>

              {airQuality && (
                <p className="text-xs text-text-muted">
                  Updated: {airQuality.current.time}
                </p>
              )}

            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">

              {/* US AQI */}

              <div className="rounded-xl border border-border bg-white p-5 shadow-sm">

                <p className="text-sm font-medium text-text-secondary">
                  US Air Quality Index
                </p>

                <div className="my-4">
                  <span className="text-5xl font-bold tracking-tight text-foreground">
                    {airLoading
                      ? "..."
                      : formatValue(
                          airQuality?.current.us_aqi,
                          0
                        )}
                  </span>
                </div>

                <span
                  className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${
                    aqiLevelStyles[airIntelligence.level]
                  }`}
                >
                  {airLoading
                    ? "Loading..."
                    : airIntelligence.category}
                </span>

                <p className="mt-4 text-xs text-text-muted">
                  Based on the US AQI scale. This is a modelled
                  estimate, not a CPCB station measurement.
                </p>

              </div>

              {/* EUROPEAN AQI */}

              <div className="rounded-xl border border-border bg-white p-5 shadow-sm">

                <p className="text-sm font-medium text-text-secondary">
                  European AQI
                </p>

                <p className="mt-4 text-4xl font-bold text-foreground">
                  {airLoading
                    ? "..."
                    : formatValue(
                        airQuality?.current.european_aqi,
                        0
                      )}
                </p>

                <p className="mt-3 text-xs text-text-muted">
                  European Air Quality Index
                </p>

              </div>

              {/* DATA SOURCE */}

              <div className="rounded-xl border border-border bg-white p-5 shadow-sm">

                <p className="text-sm font-medium text-text-secondary">
                  Data Source
                </p>

                <p className="mt-4 text-lg font-bold text-foreground">
                  {airQuality
                    ? airQuality.metadata.provider
                    : "Awaiting data"}
                </p>

                <p className="mt-3 text-xs text-text-muted">
                  {airQuality
                    ? airQuality.metadata.dataType
                    : "Select a location to retrieve data."}
                </p>

              </div>

            </div>

          </section>

          {/* ==================================
              4. AIR QUALITY FORECAST
          ================================== */}

          <section className="mb-8">

            <AirQualityForecast
              forecast={forecastIntelligence}
            />

          </section>

          {/* ==================================
              5. AIR INTELLIGENCE
          ================================== */}

          <section className="mb-8">

            <div className="mb-4">
              <h2 className="text-lg font-bold text-foreground">
                Air Intelligence
              </h2>

              <p className="text-sm text-text-secondary">
                Understand what your air-quality data means.
              </p>
            </div>

            <div className="rounded-xl border border-border bg-white p-6 shadow-sm">

              <div className="flex flex-wrap items-center justify-between gap-3">

                <div>
                  <p className="text-sm text-text-secondary">
                    Air quality assessment
                  </p>

                  <h3 className="mt-1 text-xl font-bold text-foreground">
                    {airIntelligence.category}
                  </h3>
                </div>

                <span className="rounded-full bg-primary-light px-3 py-1 text-sm font-semibold text-primary">
                  US AQI: {airIntelligence.aqi ?? "--"}
                </span>

              </div>

              <p className="mt-4 text-sm leading-6 text-text-secondary">
                {airIntelligence.summary}
              </p>

              <div className="mt-5 rounded-lg bg-surface-secondary p-4">

                <p className="text-sm font-semibold text-foreground">
                  Who should take extra care?
                </p>

                <p className="mt-1 text-sm text-text-secondary">
                  {airIntelligence.affectedGroups}
                </p>

              </div>

              <div className="mt-5">

                <h4 className="text-sm font-semibold text-foreground">
                  Recommended actions
                </h4>

                <ul className="mt-3 space-y-3">

                  {airIntelligence.recommendations.map(
                    (recommendation, index) => (
                      <li
                        key={index}
                        className="flex gap-3 text-sm text-text-secondary"
                      >
                        <span className="font-bold text-primary">
                          {index + 1}.
                        </span>

                        <span>{recommendation}</span>
                      </li>
                    )
                  )}

                </ul>

              </div>

              <p className="mt-5 border-t border-border pt-4 text-xs text-text-muted">
                General precautionary guidance based on the US
                AQI category. Not a medical diagnosis. Underlying
                air-quality data is modelled.
              </p>

            </div>

          </section>

          {/* ==================================
              6. WEATHER INTELLIGENCE
          ================================== */}

          <section className="mb-8">

            <div className="mb-4">
              <h2 className="text-lg font-bold text-foreground">
                Weather Intelligence
              </h2>

              <p className="text-sm text-text-secondary">
                Understand the weather conditions around your location.
              </p>
            </div>

            {weatherLoading && (
              <div className="rounded-xl border border-border bg-white p-6">
                <p className="text-sm text-text-secondary">
                  Fetching weather information...
                </p>
              </div>
            )}

            {weatherError && (
              <div className="rounded-xl border border-red-200 bg-white p-6">
                <p className="text-sm text-danger">
                  {weatherError}
                </p>
              </div>
            )}

            {!selectedLocation && (
              <div className="rounded-xl border border-border bg-white p-6">
                <p className="text-sm text-text-secondary">
                  Select a location to view weather information.
                </p>
              </div>
            )}

            {weather && !weatherLoading && (
              <>

                {/* CURRENT WEATHER */}

                <div className="mb-4 rounded-xl border border-border bg-white p-6 shadow-sm">

                  <div className="flex flex-wrap items-center justify-between gap-4">

                    <div>
                      <p className="text-sm text-text-secondary">
                        Current conditions
                      </p>

                      <h3 className="mt-1 text-xl font-bold text-foreground">
                        {getWeatherDescription(
                          weather.current.weather_code
                        )}
                      </h3>

                      <p className="mt-1 text-xs text-text-muted">
                        {weather.current.time}
                      </p>
                    </div>

                    <div>
                      <p className="text-4xl font-bold text-primary">
                        {formatValue(
                          weather.current.temperature_2m
                        )}°
                      </p>

                      <p className="text-xs text-text-secondary">
                        Feels like{" "}
                        {formatValue(
                          weather.current.apparent_temperature
                        )}°
                      </p>
                    </div>

                  </div>

                </div>

                {/* WEATHER METRICS */}

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">

                  <WeatherMetric
                    title="Humidity"
                    value={
                      weather.current.relative_humidity_2m !== undefined
                        ? `${weather.current.relative_humidity_2m}%`
                        : "--"
                    }
                    description="Relative humidity"
                  />

                  <WeatherMetric
                    title="Wind Speed"
                    value={
                      weather.current.wind_speed_10m !== undefined
                        ? `${weather.current.wind_speed_10m} km/h`
                        : "--"
                    }
                    description={`Direction: ${getWindDirection(
                      weather.current.wind_direction_10m
                    )}`}
                  />

                  <WeatherMetric
                    title="Wind Gusts"
                    value={
                      weather.current.wind_gusts_10m !== undefined
                        ? `${weather.current.wind_gusts_10m} km/h`
                        : "--"
                    }
                    description="Short-duration wind speed"
                  />

                  <WeatherMetric
                    title="Visibility"
                    value={
                      weather.current.visibility !== undefined
                        ? `${(
                            weather.current.visibility / 1000
                          ).toFixed(1)} km`
                        : "--"
                    }
                    description="Modelled atmospheric visibility"
                  />

                  <WeatherMetric
                    title="Cloud Cover"
                    value={
                      weather.current.cloud_cover !== undefined
                        ? `${weather.current.cloud_cover}%`
                        : "--"
                    }
                    description="Total cloud coverage"
                  />

                  <WeatherMetric
                    title="Temperature"
                    value={
                      weather.current.temperature_2m !== undefined
                        ? `${weather.current.temperature_2m}°C`
                        : "--"
                    }
                    description="Air temperature at 2 metres"
                  />

                </div>

                {/* WEATHER CONTEXT */}

                <div className="mt-4 rounded-xl border border-border bg-surface-secondary p-5">

                  <h3 className="font-semibold text-foreground">
                    Weather and Air Quality Context
                  </h3>

                  <p className="mt-2 text-sm leading-6 text-text-secondary">
                    Weather conditions can influence how pollutants
                    disperse and how people experience outdoor
                    conditions. Wind, temperature, humidity, and
                    visibility provide useful environmental context,
                    but none of these measurements alone determines
                    pollution exposure or health risk.
                  </p>

                </div>

                <p className="mt-3 text-xs text-text-muted">
                  Source: {weather.metadata.source} ·{" "}
                  {weather.metadata.dataType} ·{" "}
                  {weather.metadata.timezone}
                </p>

              </>
            )}

          </section>

          {/* ==================================
              7. POLLUTANT CONCENTRATIONS
          ================================== */}

          <section className="mb-8">

            <div className="mb-4">
              <h2 className="text-lg font-bold text-foreground">
                Pollutant Concentrations
              </h2>

              <p className="text-sm text-text-secondary">
                Understand what is present in the air.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">

              <PollutantCard
                name="PM2.5"
                description="Fine particulate matter"
                value={formatValue(airQuality?.current.pm2_5)}
                unit="µg/m³"
                loading={airLoading}
              />

              <PollutantCard
                name="PM10"
                description="Coarse particulate matter"
                value={formatValue(airQuality?.current.pm10)}
                unit="µg/m³"
                loading={airLoading}
              />

              <PollutantCard
                name="NO₂"
                description="Nitrogen dioxide"
                value={formatValue(
                  airQuality?.current.nitrogen_dioxide
                )}
                unit="µg/m³"
                loading={airLoading}
              />

              <PollutantCard
                name="SO₂"
                description="Sulphur dioxide"
                value={formatValue(
                  airQuality?.current.sulphur_dioxide
                )}
                unit="µg/m³"
                loading={airLoading}
              />

              <PollutantCard
                name="CO"
                description="Carbon monoxide"
                value={formatValue(
                  airQuality?.current.carbon_monoxide
                )}
                unit="µg/m³"
                loading={airLoading}
              />

              <PollutantCard
                name="O₃"
                description="Ozone"
                value={formatValue(airQuality?.current.ozone)}
                unit="µg/m³"
                loading={airLoading}
              />

            </div>

          </section>

          {/* ==================================
              8. POLLUTANT INTELLIGENCE
          ================================== */}

          <section className="mb-8">

            <div className="mb-4">
              <h2 className="text-lg font-bold text-foreground">
                Understand Your Pollutants
              </h2>

              <p className="text-sm text-text-secondary">
                Learn where pollutants come from, why they matter,
                and how to reduce exposure.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">

              {pollutantInsights.map((pollutant) => (
                <article
                  key={pollutant.id}
                  className="rounded-xl border border-border bg-white p-5 shadow-sm"
                >

                  <div className="flex flex-wrap items-start justify-between gap-3">

                    <div>
                      <h3 className="text-lg font-bold text-foreground">
                        {pollutant.name}
                      </h3>

                      <p className="text-xs text-text-secondary">
                        {pollutant.fullName}
                      </p>
                    </div>

                    <div className="rounded-lg bg-primary-light px-3 py-2 text-right">

                      <p className="text-lg font-bold text-primary">
                        {pollutant.value !== null
                          ? pollutant.value.toFixed(1)
                          : "--"}
                      </p>

                      <p className="text-xs text-text-secondary">
                        {pollutant.unit}
                      </p>

                    </div>

                  </div>

                  <p className="mt-4 text-sm leading-6 text-text-secondary">
                    {pollutant.description}
                  </p>

                  <div className="mt-4">

                    <h4 className="text-sm font-semibold text-foreground">
                      Common sources
                    </h4>

                    <p className="mt-1 text-sm text-text-secondary">
                      {pollutant.commonSources}
                    </p>

                  </div>

                  <div className="mt-4 rounded-lg bg-surface-secondary p-3">

                    <h4 className="text-sm font-semibold text-foreground">
                      Why it matters
                    </h4>

                    <p className="mt-1 text-sm text-text-secondary">
                      {pollutant.whyItMatters}
                    </p>

                  </div>

                  <div className="mt-4">

                    <h4 className="text-sm font-semibold text-foreground">
                      Practical precautions
                    </h4>

                    <ul className="mt-2 space-y-2">

                      {pollutant.actions.map((action, index) => (
                        <li
                          key={index}
                          className="flex gap-2 text-sm text-text-secondary"
                        >
                          <span className="font-semibold text-primary">
                            •
                          </span>

                          <span>{action}</span>
                        </li>
                      ))}

                    </ul>

                  </div>

                </article>
              ))}

            </div>

            <p className="mt-4 text-xs text-text-muted">
              Pollutant concentrations are modelled estimates.
              General precautions are educational and are not a
              medical diagnosis. Individual pollutant concentrations
              must be interpreted using pollutant-specific standards
              and averaging periods.
            </p>

          </section>

          {/* ==================================
              9. AI CLEAN AIR ASSISTANT
          ================================== */}

          <section
            id="assistant"
            className="mb-8 scroll-mt-6"
          >
            <AssistantChat location={selectedLocation} />
          </section>

          {/* ==================================
              10. FAMILY AIRCARE
          ================================== */}

          <section
            id="family-aircare"
            className="mb-8 scroll-mt-6"
          >
            <FamilyAirCare
              aqi={airQuality?.current.us_aqi ?? null}
            />
          </section>

          {/* ==================================
              11. INDOOR AIR ADVISOR
          ================================== */}

          <section
            id="indoor-air"
            className="mb-8 scroll-mt-6"
          >
            <IndoorAirAdvisor
              aqi={airQuality?.current.us_aqi ?? null}
            />
          </section>

          {/* ==================================
              12. DAILY ROUTINE PLANNER
          ================================== */}

          <section
            id="daily-planner"
            className="mb-8 scroll-mt-6"
          >
            <DailyRoutinePlanner
              aqi={airQuality?.current.us_aqi ?? null}
              weather={weather?.current ?? null}
            />
          </section>

          {/* ==================================
              13. IMPACT TRACKER
          ================================== */}

          <section
            id="impact-tracker"
            className="mb-8 scroll-mt-6"
          >
            <ImpactTracker
              aqi={airQuality?.current.us_aqi ?? null}
            />
          </section>

          {/* ==================================
              14. DATA TRANSPARENCY
          ================================== */}

          {airQuality && (
            <section
              id="data-transparency"
              className="scroll-mt-6 rounded-xl border border-border bg-surface-secondary p-5"
            >

              <h3 className="text-sm font-bold text-foreground">
                About This Air-Quality Data
              </h3>

              <div className="mt-3 grid grid-cols-1 gap-3 text-xs text-text-secondary sm:grid-cols-2">

                <p>
                  <span className="font-semibold text-foreground">
                    Provider:
                  </span>{" "}
                  {airQuality.metadata.provider}
                </p>

                <p>
                  <span className="font-semibold text-foreground">
                    Data type:
                  </span>{" "}
                  {airQuality.metadata.dataType}
                </p>

                <p>
                  <span className="font-semibold text-foreground">
                    Requested coordinates:
                  </span>{" "}
                  {airQuality.location.latitude},{" "}
                  {airQuality.location.longitude}
                </p>

                <p>
                  <span className="font-semibold text-foreground">
                    Model grid coordinates:
                  </span>{" "}
                  {airQuality.modelGrid.latitude},{" "}
                  {airQuality.modelGrid.longitude}
                </p>

                <p>
                  <span className="font-semibold text-foreground">
                    Timestamp:
                  </span>{" "}
                  {airQuality.metadata.timestamp}
                </p>

                <p>
                  <span className="font-semibold text-foreground">
                    Timezone:
                  </span>{" "}
                  {airQuality.metadata.timezone}
                </p>

                <p>
                  <span className="font-semibold text-foreground">
                    Forecast type:
                  </span>{" "}
                  {airQuality.metadata.forecastType}
                </p>

                <p>
                  <span className="font-semibold text-foreground">
                    Forecast coverage:
                  </span>{" "}
                  {airQuality.metadata.forecastHours} hours
                </p>

              </div>

              <p className="mt-4 text-xs text-text-muted">
                Modelled estimates represent atmospheric conditions
                at the model grid location. They are not direct
                measurements from a nearby CPCB monitoring station.
                US AQI and European AQI use different scales and
                should not be treated as interchangeable.
              </p>

            </section>
          )}

        </main>

      </div>

    </div>
  );
}

// ==========================================
// REUSABLE POLLUTANT CARD
// ==========================================

type PollutantCardProps = {
  name: string;
  description: string;
  value: string;
  unit: string;
  loading: boolean;
};

function PollutantCard({
  name,
  description,
  value,
  unit,
  loading,
}: PollutantCardProps) {
  return (
    <div className="rounded-xl border border-border bg-white p-5 shadow-sm">

      <p className="text-sm font-semibold text-foreground">
        {name}
      </p>

      <p className="mt-1 text-xs text-text-secondary">
        {description}
      </p>

      <div className="mt-4 flex items-baseline gap-2">

        <span className="text-3xl font-bold text-foreground">
          {loading ? "..." : value}
        </span>

        <span className="text-xs text-text-muted">
          {unit}
        </span>

      </div>

    </div>
  );
}

// ==========================================
// REUSABLE WEATHER METRIC
// ==========================================

type WeatherMetricProps = {
  title: string;
  value: string;
  description: string;
};

function WeatherMetric({
  title,
  value,
  description,
}: WeatherMetricProps) {
  return (
    <div className="rounded-xl border border-border bg-white p-5 shadow-sm">

      <p className="text-sm font-medium text-text-secondary">
        {title}
      </p>

      <p className="mt-3 text-2xl font-bold text-foreground">
        {value}
      </p>

      <p className="mt-2 text-xs text-text-muted">
        {description}
      </p>

    </div>
  );
}