"use client";

type FamilyMember = {
  id: number;
  age: number;
  role: string;
  activity: string;
};

type FamilyAirCareProps = {
  aqi: number | null;
};

const familyMembers: FamilyMember[] = [
  {
    id: 1,
    age: 30,
    role: "Adult",
    activity: "Daily commute",
  },
  {
    id: 2,
    age: 20,
    role: "Young adult",
    activity: "College and outdoor exercise",
  },
  {
    id: 3,
    age: 7,
    role: "Child",
    activity: "School and outdoor play",
  },
];

function getAirLevel(aqi: number | null) {
  if (aqi === null) {
    return {
      label: "Awaiting air-quality data",
      color: "text-text-secondary",
      description: "Select a location to receive family recommendations.",
    };
  }

  if (aqi <= 50) {
    return {
      label: "Good",
      color: "text-success",
      description: "Air quality is generally satisfactory.",
    };
  }

  if (aqi <= 100) {
    return {
      label: "Moderate",
      color: "text-warning",
      description: "Most people can continue normal activities.",
    };
  }

  if (aqi <= 150) {
    return {
      label: "Unhealthy for Sensitive Groups",
      color: "text-orange-600",
      description: "Sensitive individuals should reduce prolonged outdoor exertion.",
    };
  }

  if (aqi <= 200) {
    return {
      label: "Unhealthy",
      color: "text-danger",
      description: "Everyone should reduce prolonged outdoor exertion.",
    };
  }

  if (aqi <= 300) {
    return {
      label: "Very Unhealthy",
      color: "text-purple-700",
      description: "Avoid outdoor exertion and prioritise cleaner indoor air.",
    };
  }

  return {
    label: "Hazardous",
    color: "text-red-900",
    description: "Avoid outdoor exposure and follow official local health guidance.",
  };
}

function getRecommendations(
  member: FamilyMember,
  aqi: number | null
) {
  if (aqi === null) {
    return [
      "Select a location to receive personalised guidance.",
    ];
  }

  if (aqi <= 50) {
    if (member.age < 18) {
      return [
        "Normal outdoor play is generally acceptable.",
        "Continue regular school and outdoor activities.",
        "Check air quality before extended outdoor activities.",
      ];
    }

    return [
      "Continue your usual outdoor activities.",
      "Prefer walking or cycling for suitable short journeys.",
      "Check air quality before strenuous exercise.",
    ];
  }

  if (aqi <= 100) {
    return [
      "Continue normal activities if you feel well.",
      "Avoid unnecessarily prolonged strenuous exercise.",
      "Check air quality before outdoor activities.",
    ];
  }

  if (aqi <= 150) {
    if (member.age < 18) {
      return [
        "Reduce prolonged or strenuous outdoor play.",
        "Prefer indoor activities when pollution is elevated.",
        "Keep school and commute precautions in mind.",
      ];
    }

    return [
      "Reduce prolonged strenuous outdoor exercise.",
      "Consider cleaner transport routes where practical.",
      "Take breaks in cleaner indoor environments.",
    ];
  }

  if (aqi <= 200) {
    return [
      "Reduce prolonged outdoor physical activity.",
      "Move exercise indoors where indoor air is cleaner.",
      "Choose less congested routes for necessary journeys.",
    ];
  }

  return [
    "Avoid outdoor physical exertion.",
    "Keep necessary outdoor trips brief.",
    "Use a cleaner indoor environment where possible.",
    "Follow official local health advisories.",
  ];
}

export default function FamilyAirCare({
  aqi,
}: FamilyAirCareProps) {
  const airLevel = getAirLevel(aqi);

  return (
    <section className="rounded-2xl border border-border bg-surface p-6 shadow-sm">

      <div className="mb-6 flex flex-wrap items-start justify-between gap-3">

        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-primary">
            Personalised protection
          </p>

          <h2 className="mt-1 text-xl font-bold">
            Family AirCare
          </h2>

          <p className="mt-1 text-sm text-text-secondary">
            Air-quality guidance for every family member.
          </p>
        </div>

        <div className="rounded-xl bg-surface-secondary px-4 py-3">
          <p className="text-xs text-text-secondary">
            Current US AQI
          </p>

          <p className="text-2xl font-bold">
            {aqi ?? "--"}
          </p>

          <p className={`text-xs font-semibold ${airLevel.color}`}>
            {airLevel.label}
          </p>
        </div>

      </div>

      <div className="mb-5 rounded-xl bg-primary-light p-4">
        <p className="font-semibold text-primary">
          Family protection summary
        </p>

        <p className="mt-1 text-sm text-foreground">
          {airLevel.description}
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">

        {familyMembers.map((member) => {
          const recommendations = getRecommendations(
            member,
            aqi
          );

          return (
            <article
              key={member.id}
              className="rounded-xl border border-border p-4"
            >

              <div className="mb-3">
                <span className="text-2xl">
                  {member.age < 18 ? "🧒" : member.age < 25 ? "🎓" : "👤"}
                </span>

                <h3 className="mt-2 font-semibold">
                  {member.role}
                </h3>

                <p className="text-sm text-text-secondary">
                  Age {member.age}
                </p>

                <p className="mt-1 text-xs text-text-muted">
                  {member.activity}
                </p>
              </div>

              <div className="border-t border-border pt-3">
                <p className="mb-2 text-sm font-semibold">
                  Recommended actions
                </p>

                <ul className="space-y-2">
                  {recommendations.map((recommendation, index) => (
                    <li
                      key={index}
                      className="flex gap-2 text-sm text-text-secondary"
                    >
                      <span className="text-primary">✓</span>
                      <span>{recommendation}</span>
                    </li>
                  ))}
                </ul>
              </div>

            </article>
          );
        })}

      </div>

      <p className="mt-5 text-xs leading-relaxed text-text-muted">
        These are general precautionary recommendations based on
        the US AQI. They are not medical advice. Individual needs
        vary; follow official local health guidance.
      </p>

    </section>
  );
}