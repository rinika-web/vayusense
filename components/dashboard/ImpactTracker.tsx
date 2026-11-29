"use client";

import { useMemo, useState } from "react";

type TransportMode =
  | "public-transport"
  | "walking"
  | "cycling"
  | "remote-work";

type ImpactTrackerProps = {
  aqi: number | null;
};

const transportOptions: {
  value: TransportMode;
  label: string;
  description: string;
}[] = [
  {
    value: "public-transport",
    label: "Public transport",
    description: "Bus, metro or train instead of a private car.",
  },
  {
    value: "walking",
    label: "Walking",
    description: "Walk for suitable short journeys when outdoor conditions permit.",
  },
  {
    value: "cycling",
    label: "Cycling",
    description: "Cycle when the route, weather and air quality are suitable.",
  },
  {
    value: "remote-work",
    label: "Remote work",
    description: "Avoid the commute by working or studying from home.",
  },
];

export default function ImpactTracker({ aqi }: ImpactTrackerProps) {
  const [distance, setDistance] = useState("5");
  const [days, setDays] = useState("5");
  const [transportMode, setTransportMode] =
    useState<TransportMode>("public-transport");

  const [hasCalculated, setHasCalculated] = useState(false);

  const oneWayDistance = Number(distance);
  const commuteDays = Number(days);

  const isValid =
    distance.trim() !== "" &&
    days.trim() !== "" &&
    Number.isFinite(oneWayDistance) &&
    Number.isFinite(commuteDays) &&
    oneWayDistance > 0 &&
    oneWayDistance <= 200 &&
    commuteDays >= 1 &&
    commuteDays <= 7 &&
    Number.isInteger(commuteDays);

  const weeklyImpact = useMemo(() => {
    if (!isValid) return 0;

    // Assumes a private-car journey would otherwise be made.
    // Round trip = one-way distance × 2.
    return oneWayDistance * 2 * commuteDays;
  }, [isValid, oneWayDistance, commuteDays]);

  const selectedOption = transportOptions.find(
    (option) => option.value === transportMode
  );

  const needsAirQualityCaution =
    aqi !== null &&
    aqi > 100 &&
    (transportMode === "walking" || transportMode === "cycling");

  return (
    <section className="rounded-2xl border border-border bg-surface p-6 shadow-sm">

      {/* Heading */}

      <div className="mb-6">
        <p className="text-xs font-semibold uppercase tracking-wider text-primary">
          Sustainable choices
        </p>

        <h2 className="mt-1 text-xl font-bold text-foreground">
          Impact Tracker
        </h2>

        <p className="mt-1 text-sm text-text-secondary">
          Explore how choosing alternatives to private-car journeys
          could reduce your household&apos;s vehicle travel.
        </p>
      </div>

      {/* Input Form */}

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">

        <div>
          <label
            htmlFor="commute-distance"
            className="mb-2 block text-sm font-semibold text-foreground"
          >
            One-way commute distance (km)
          </label>

          <input
            id="commute-distance"
            type="number"
            min="0.1"
            max="200"
            step="0.1"
            value={distance}
            onChange={(event) => {
              setDistance(event.target.value);
              setHasCalculated(false);
            }}
            className="w-full rounded-lg border border-border bg-white px-4 py-3 text-sm outline-none focus:border-primary"
            placeholder="Example: 5"
          />

          <p className="mt-1 text-xs text-text-muted">
            Enter the distance for one direction, not the round trip.
          </p>
        </div>

        <div>
          <label
            htmlFor="commute-days"
            className="mb-2 block text-sm font-semibold text-foreground"
          >
            Commute days per week
          </label>

          <input
            id="commute-days"
            type="number"
            min="1"
            max="7"
            step="1"
            value={days}
            onChange={(event) => {
              setDays(event.target.value);
              setHasCalculated(false);
            }}
            className="w-full rounded-lg border border-border bg-white px-4 py-3 text-sm outline-none focus:border-primary"
            placeholder="Example: 5"
          />

          <p className="mt-1 text-xs text-text-muted">
            Enter a value between 1 and 7.
          </p>
        </div>

      </div>

      {/* Transport Selection */}

      <div className="mt-6">

        <label
          htmlFor="transport-mode"
          className="mb-2 block text-sm font-semibold text-foreground"
        >
          Your alternative transport choice
        </label>

        <select
          id="transport-mode"
          value={transportMode}
          onChange={(event) => {
            setTransportMode(event.target.value as TransportMode);
            setHasCalculated(false);
          }}
          className="w-full rounded-lg border border-border bg-white px-4 py-3 text-sm outline-none focus:border-primary"
        >
          {transportOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>

        <p className="mt-2 text-sm text-text-secondary">
          {selectedOption?.description}
        </p>

      </div>

      {/* Air Quality Caution */}

      {needsAirQualityCaution && (
        <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4">
          <p className="text-sm font-semibold text-amber-800">
            Check outdoor air quality before travelling
          </p>

          <p className="mt-1 text-sm text-amber-700">
            The current modelled US AQI is above 100. Consider
            public transport or another suitable alternative rather
            than strenuous outdoor travel. Follow local health advisories.
          </p>
        </div>
      )}

      {/* Calculate Button */}

      <button
        type="button"
        disabled={!isValid}
        onClick={() => setHasCalculated(true)}
        className="mt-6 w-full rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-white transition hover:bg-primary-dark disabled:cursor-not-allowed disabled:opacity-50"
      >
        Calculate My Weekly Impact
      </button>

      {!isValid && (
        <p className="mt-2 text-xs text-danger">
          Enter a one-way distance greater than 0 and no more than
          200 km, and a whole number of commute days from 1 to 7.
        </p>
      )}

      {/* Result */}

      {hasCalculated && isValid && (
        <div className="mt-6 rounded-xl border border-primary/20 bg-primary-light p-5">

          <p className="text-sm font-semibold text-primary">
            Your estimated weekly impact
          </p>

          <div className="mt-3 flex flex-wrap items-end gap-2">

            <span className="text-4xl font-bold text-primary">
              {weeklyImpact.toFixed(1)}
            </span>

            <span className="pb-1 text-sm font-medium text-foreground">
              private-car km potentially avoided per week
            </span>

          </div>

          <div className="mt-4 grid grid-cols-2 gap-3">

            <div className="rounded-lg bg-white p-3">
              <p className="text-xs text-text-secondary">
                One-way distance
              </p>

              <p className="mt-1 font-bold text-foreground">
                {oneWayDistance.toFixed(1)} km
              </p>
            </div>

            <div className="rounded-lg bg-white p-3">
              <p className="text-xs text-text-secondary">
                Commute days
              </p>

              <p className="mt-1 font-bold text-foreground">
                {commuteDays} days/week
              </p>
            </div>

          </div>

          <p className="mt-4 text-sm leading-relaxed text-foreground">
            By choosing {selectedOption?.label.toLowerCase()} for
            these journeys, you could avoid approximately{" "}
            <strong>{weeklyImpact.toFixed(1)} km</strong> of
            private-car travel in a week, compared with driving
            alone for every journey.
          </p>

        </div>
      )}

      {/* Transparency */}

      <div className="mt-6 rounded-xl bg-surface-secondary p-4">

        <h3 className="text-sm font-semibold text-foreground">
          How is this calculated?
        </h3>

        <p className="mt-2 text-sm leading-relaxed text-text-secondary">
          Potential private-car distance avoided =
          one-way commute distance × 2 × commute days per week.
        </p>

        <p className="mt-2 text-xs leading-relaxed text-text-muted">
          This is a scenario estimate, not a measured reduction.
          It assumes you would otherwise drive alone for the entire
          round trip on each selected day and actually use the
          chosen alternative. It does not calculate CO₂, PM2.5,
          NOx or health benefits. It also does not account for
          emissions from public transport.
        </p>

      </div>

    </section>
  );
}