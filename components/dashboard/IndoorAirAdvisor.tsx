type IndoorAirAdvisorProps = {
  aqi: number | null;
};

type Advice = {
  title: string;
  description: string;
  priority: "high" | "medium" | "low";
};

function getIndoorAdvice(aqi: number | null): Advice[] {
  if (aqi === null) {
    return [
      {
        title: "Check outdoor air quality",
        description:
          "Select a location to receive ventilation and indoor-air recommendations.",
        priority: "medium",
      },
    ];
  }

  if (aqi <= 50) {
    return [
      {
        title: "Ventilate your rooms",
        description:
          "When outdoor air is clean, open windows periodically to exchange indoor air.",
        priority: "low",
      },
      {
        title: "Control indoor pollution sources",
        description:
          "Avoid smoking indoors and use kitchen exhaust while cooking.",
        priority: "medium",
      },
      {
        title: "Keep your home clean",
        description:
          "Use damp dusting and regular cleaning to reduce settled dust.",
        priority: "low",
      },
    ];
  }

  if (aqi <= 100) {
    return [
      {
        title: "Choose ventilation times carefully",
        description:
          "Ventilate when outdoor air quality is relatively better, rather than keeping windows open continuously.",
        priority: "medium",
      },
      {
        title: "Reduce indoor pollution",
        description:
          "Avoid smoking, incense, candles and unnecessary combustion indoors.",
        priority: "medium",
      },
      {
        title: "Use kitchen exhaust",
        description:
          "Use an exhaust fan that vents outdoors while cooking, if available.",
        priority: "medium",
      },
    ];
  }

  return [
    {
      title: "Limit outdoor-air entry during pollution peaks",
      description:
        "Keep windows and external doors closed when outdoor pollution is high. Ventilate when outdoor air improves.",
      priority: "high",
    },
    {
      title: "Consider a HEPA air purifier",
      description:
        "Use a correctly sized portable HEPA purifier in occupied rooms, especially bedrooms. Maintain filters as recommended.",
      priority: "high",
    },
    {
      title: "Avoid indoor smoke and fumes",
      description:
        "Avoid smoking, incense, candles and mosquito coils. Reduce frying and other high-emission cooking activities.",
      priority: "high",
    },
    {
      title: "Use kitchen ventilation",
      description:
        "Run an exhaust hood that vents outdoors during cooking, if available.",
      priority: "medium",
    },
    {
      title: "Clean without raising dust",
      description:
        "Prefer damp mopping and damp dusting instead of dry sweeping.",
      priority: "medium",
    },
  ];
}

const priorityStyles = {
  high: "bg-red-50 text-red-700",
  medium: "bg-amber-50 text-amber-700",
  low: "bg-green-50 text-green-700",
};

export default function IndoorAirAdvisor({
  aqi,
}: IndoorAirAdvisorProps) {
  const advice = getIndoorAdvice(aqi);

  return (
    <section className="rounded-2xl border border-border bg-surface p-6 shadow-sm">

      <div className="mb-5">
        <p className="text-xs font-semibold uppercase tracking-wider text-primary">
          Healthier indoor environment
        </p>

        <h2 className="mt-1 text-xl font-bold">
          Indoor Air Advisor
        </h2>

        <p className="mt-1 text-sm text-text-secondary">
          Practical steps to reduce indoor pollution exposure.
        </p>
      </div>

      <div className="mb-5 rounded-xl bg-primary-light p-4">
        <p className="font-semibold text-primary">
          Your indoor-air action plan
        </p>

        <p className="mt-1 text-sm text-foreground">
          {aqi === null
            ? "Select a location to generate recommendations."
            : aqi > 100
              ? "Outdoor pollution is elevated. Prioritise cleaner indoor air and carefully timed ventilation."
              : "Outdoor pollution is currently lower. Maintain good ventilation and prevent indoor pollution sources."}
        </p>
      </div>

      <div className="space-y-3">
        {advice.map((item, index) => (
          <article
            key={index}
            className="rounded-xl border border-border p-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">

              <h3 className="font-semibold">
                {item.title}
              </h3>

              <span
                className={`rounded-full px-3 py-1 text-xs font-semibold ${priorityStyles[item.priority]}`}
              >
                {item.priority.toUpperCase()} PRIORITY
              </span>

            </div>

            <p className="mt-2 text-sm leading-relaxed text-text-secondary">
              {item.description}
            </p>
          </article>
        ))}
      </div>

      <p className="mt-4 text-xs leading-relaxed text-text-muted">
        Recommendations are based on outdoor modelled US AQI.
        Indoor pollution can differ significantly. These suggestions
        do not represent indoor sensor measurements.
      </p>

    </section>
  );
}