"use client";

import { useMemo, useState } from "react";

type Weather = {
  temperature_2m?: number;
  apparent_temperature?: number;
  weather_code?: number;
  wind_speed_10m?: number;
  visibility?: number;
};

type DailyRoutinePlannerProps = {
  aqi: number | null;
  weather: Weather | null;
};

type Routine = {
  id: string;
  category: string;
  title: string;
  description: string;
  reason: string;
  priority: "high" | "medium" | "low";
};

function getRoutines(
  aqi: number | null,
  weather: Weather | null
): Routine[] {
  const highPollution = aqi !== null && aqi > 100;
  const veryHighPollution = aqi !== null && aqi > 150;

  const weatherCode = weather?.weather_code;

  const rainy =
    weatherCode !== undefined &&
    (
      (weatherCode >= 51 && weatherCode <= 67) ||
      (weatherCode >= 80 && weatherCode <= 82) ||
      (weatherCode >= 95 && weatherCode <= 99)
    );

  const strongWind =
    weather?.wind_speed_10m !== undefined &&
    weather.wind_speed_10m > 30;

  const hotWeather =
    weather?.temperature_2m !== undefined &&
    weather.temperature_2m >= 35;

  const routines: Routine[] = [];

  // COMMUTING
  routines.push({
    id: "commute",
    category: "Transportation",
    title: highPollution
      ? "Choose a lower-exposure commute"
      : "Consider cleaner transport",
    description: highPollution
      ? "Prefer public transport or carpooling where practical. Avoid busy roads and congested junctions."
      : "For suitable short journeys, consider walking, cycling or public transport instead of a private vehicle.",
    reason: highPollution
      ? "Reducing time near traffic can help limit exposure to roadside pollution."
      : "Reducing unnecessary private-vehicle journeys can help reduce transport emissions.",
    priority: highPollution ? "high" : "medium",
  });

  // EXERCISE
  routines.push({
    id: "exercise",
    category: "Physical activity",
    title: highPollution
      ? "Move exercise indoors"
      : "Plan outdoor exercise carefully",
    description: highPollution
      ? "Choose indoor exercise in a cleaner-air environment. Avoid strenuous outdoor workouts."
      : "Outdoor walking or exercise may be reasonable when conditions are suitable. Check air quality again before starting.",
    reason: highPollution
      ? "Physical exertion increases the amount of air you breathe."
      : "Air quality and weather both affect outdoor activity suitability.",
    priority: highPollution ? "high" : "medium",
  });

  // ERRANDS
  routines.push({
    id: "errands",
    category: "Daily errands",
    title: "Combine nearby errands",
    description:
      "Plan grocery shopping, pharmacy visits and other nearby tasks together instead of making several separate vehicle trips.",
    reason:
      "Fewer separate journeys can reduce unnecessary vehicle kilometres and associated emissions.",
    priority: "medium",
  });

  // COOKING
  routines.push({
    id: "cooking",
    category: "Household",
    title: "Reduce cooking-related indoor pollution",
    description:
      "Use an exhaust hood that vents outdoors if available. Avoid smoking, incense and unnecessary indoor combustion.",
    reason:
      "Cooking and combustion can introduce particles and gases into indoor air.",
    priority: "high",
  });

  // WEATHER-SPECIFIC ACTION
  if (rainy) {
    routines.push({
      id: "rain",
      category: "Weather",
      title: "Adjust outdoor travel for rain",
      description:
        "Carry rain protection and avoid unsafe cycling or walking conditions. Consider public transport for longer journeys.",
      reason:
        "Wet roads and reduced visibility can make some travel options less safe.",
      priority: "medium",
    });
  }

  if (strongWind) {
    routines.push({
      id: "wind",
      category: "Weather",
      title: "Check conditions before outdoor activity",
      description:
        "Strong winds can create uncomfortable or unsafe conditions. Check local weather alerts before travelling.",
      reason:
        "Wind speed alone does not establish whether air quality is safe.",
      priority: "medium",
    });
  }

  if (hotWeather) {
    routines.push({
      id: "heat",
      category: "Weather",
      title: "Avoid strenuous activity during peak heat",
      description:
        "Prefer cooler hours or indoor activity. Stay hydrated and follow local heat advisories.",
      reason:
        "High temperatures can increase heat stress during physical activity.",
      priority: "medium",
    });
  }

  if (veryHighPollution) {
    routines.push({
      id: "outdoor",
      category: "Pollution alert",
      title: "Reduce non-essential outdoor exposure",
      description:
        "Postpone outdoor activities where possible and follow official local air-quality advisories.",
      reason:
        "Very elevated AQI calls for stronger exposure-reduction precautions.",
      priority: "high",
    });
  }

  return routines;
}

const priorityStyles = {
  high: "bg-red-50 text-red-700",
  medium: "bg-amber-50 text-amber-700",
  low: "bg-green-50 text-green-700",
};

export default function DailyRoutinePlanner({
  aqi,
  weather,
}: DailyRoutinePlannerProps) {
  const [completed, setCompleted] = useState<string[]>([]);

  const routines = useMemo(
    () => getRoutines(aqi, weather),
    [aqi, weather]
  );

  function toggleCompleted(id: string) {
    setCompleted((previous) =>
      previous.includes(id)
        ? previous.filter((item) => item !== id)
        : [...previous, id]
    );
  }

  const completedCount = routines.filter((routine) =>
    completed.includes(routine.id)
  ).length;

  const progress =
    routines.length > 0
      ? Math.round((completedCount / routines.length) * 100)
      : 0;

  return (
    <section className="rounded-2xl border border-border bg-surface p-6 shadow-sm">

      <div className="mb-5">
        <p className="text-xs font-semibold uppercase tracking-wider text-primary">
          Sustainable daily living
        </p>

        <h2 className="mt-1 text-xl font-bold">
          Daily Routine Planner
        </h2>

        <p className="mt-1 text-sm text-text-secondary">
          Practical daily actions based on your local air quality and weather.
        </p>
      </div>

      {/* Progress */}

      <div className="mb-6 rounded-xl bg-primary-light p-4">

        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="font-semibold text-primary">
              Today&apos;s action progress
            </p>

            <p className="mt-1 text-sm text-foreground">
              {completedCount} of {routines.length} actions completed
            </p>
          </div>

          <span className="text-2xl font-bold text-primary">
            {progress}%
          </span>
        </div>

        <div className="mt-3 h-2 overflow-hidden rounded-full bg-white">
          <div
            className="h-full rounded-full bg-primary transition-all"
            style={{ width: `${progress}%` }}
          />
        </div>

      </div>

      {/* Routine Cards */}

      <div className="space-y-3">

        {routines.map((routine) => {
          const isCompleted = completed.includes(routine.id);

          return (
            <article
              key={routine.id}
              className={`rounded-xl border p-4 transition ${
                isCompleted
                  ? "border-primary/30 bg-primary-light/40"
                  : "border-border"
              }`}
            >

              <div className="flex flex-wrap items-start justify-between gap-3">

                <div className="min-w-0 flex-1">

                  <p className="text-xs font-semibold uppercase tracking-wide text-primary">
                    {routine.category}
                  </p>

                  <h3 className="mt-1 font-semibold">
                    {routine.title}
                  </h3>

                </div>

                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${priorityStyles[routine.priority]}`}
                >
                  {routine.priority.toUpperCase()}
                </span>

              </div>

              <p className="mt-3 text-sm leading-relaxed text-text-secondary">
                {routine.description}
              </p>

              <div className="mt-3 rounded-lg bg-surface-secondary p-3">
                <p className="text-xs font-semibold text-foreground">
                  Why this matters
                </p>

                <p className="mt-1 text-xs leading-relaxed text-text-secondary">
                  {routine.reason}
                </p>
              </div>

              <label className="mt-4 flex cursor-pointer items-center gap-2 text-sm font-medium">

                <input
                  type="checkbox"
                  checked={isCompleted}
                  onChange={() => toggleCompleted(routine.id)}
                  className="h-4 w-4 accent-primary"
                />

                {isCompleted
                  ? "Completed"
                  : "Mark as completed"}

              </label>

            </article>
          );
        })}

      </div>

      <p className="mt-5 text-xs leading-relaxed text-text-muted">
        Recommendations use modelled outdoor US AQI and available
        weather information. They are general guidance, not medical
        advice or measured emissions reductions. Weather and air
        quality can change throughout the day.
      </p>

    </section>
  );
}