export type PollutantInput = {
  pm2_5?: number;
  pm10?: number;
  nitrogen_dioxide?: number;
  sulphur_dioxide?: number;
  carbon_monoxide?: number;
  ozone?: number;
};

export type PollutantInsight = {
  id: string;
  name: string;
  fullName: string;
  value: number | null;
  unit: string;
  description: string;
  commonSources: string;
  whyItMatters: string;
  actions: string[];
};

export function getPollutantInsights(
  data: PollutantInput
): PollutantInsight[] {
  return [
    {
      id: "pm2_5",
      name: "PM2.5",
      fullName: "Fine Particulate Matter",
      value: data.pm2_5 ?? null,
      unit: "µg/m³",
      description:
        "Tiny airborne particles with a diameter of 2.5 micrometres or smaller.",
      commonSources:
        "Vehicle exhaust, industrial emissions, fuel burning, cooking, and smoke.",
      whyItMatters:
        "These particles can penetrate deep into the lungs and may enter the bloodstream.",
      actions: [
        "Reduce prolonged outdoor exertion when particle pollution is elevated.",
        "Avoid indoor smoking and unnecessary burning.",
        "Use a properly sized air purifier with an effective particle filter if available.",
      ],
    },

    {
      id: "pm10",
      name: "PM10",
      fullName: "Coarse Particulate Matter",
      value: data.pm10 ?? null,
      unit: "µg/m³",
      description:
        "Inhalable airborne particles with a diameter of 10 micrometres or smaller.",
      commonSources:
        "Road dust, construction, soil, industrial activity, and other mechanical processes.",
      whyItMatters:
        "These particles can enter the respiratory system and irritate the airways.",
      actions: [
        "Avoid areas with visible dust where possible.",
        "Use damp cleaning methods instead of dry sweeping.",
        "Keep windows closed when nearby dust-generating activity is intense.",
      ],
    },

    {
      id: "nitrogen_dioxide",
      name: "NO₂",
      fullName: "Nitrogen Dioxide",
      value: data.nitrogen_dioxide ?? null,
      unit: "µg/m³",
      description:
        "A reactive gas produced mainly during high-temperature combustion.",
      commonSources:
        "Motor vehicles, power plants, industrial combustion, and gas-burning appliances.",
      whyItMatters:
        "Exposure can irritate airways and worsen respiratory conditions such as asthma.",
      actions: [
        "Avoid spending unnecessary time close to heavy traffic.",
        "Ensure kitchens have appropriate ventilation when using gas appliances.",
        "Avoid running combustion engines in enclosed spaces.",
      ],
    },

    {
      id: "sulphur_dioxide",
      name: "SO₂",
      fullName: "Sulphur Dioxide",
      value: data.sulphur_dioxide ?? null,
      unit: "µg/m³",
      description:
        "A gas released when fuels containing sulphur are burned.",
      commonSources:
        "Coal combustion, industrial facilities, power generation, and some industrial processes.",
      whyItMatters:
        "It can irritate the respiratory system and may trigger breathing difficulties, especially in people with asthma.",
      actions: [
        "Follow local pollution advisories when SO₂ levels are elevated.",
        "Reduce strenuous outdoor activity if advised.",
        "Avoid exposure to industrial smoke and combustion sources.",
      ],
    },

    {
      id: "carbon_monoxide",
      name: "CO",
      fullName: "Carbon Monoxide",
      value: data.carbon_monoxide ?? null,
      unit: "µg/m³",
      description:
        "A colourless and odourless gas produced by incomplete combustion.",
      commonSources:
        "Vehicle exhaust, generators, charcoal burning, and poorly maintained fuel-burning appliances.",
      whyItMatters:
        "Carbon monoxide reduces the blood's ability to carry oxygen. High exposure can be life-threatening.",
      actions: [
        "Never operate generators or charcoal-burning devices indoors.",
        "Never run a vehicle engine inside an enclosed garage.",
        "Install a certified carbon monoxide alarm where appropriate.",
        "Maintain fuel-burning appliances and ensure safe ventilation.",
      ],
    },

    {
      id: "ozone",
      name: "O₃",
      fullName: "Ground-Level Ozone",
      value: data.ozone ?? null,
      unit: "µg/m³",
      description:
        "A reactive gas formed when nitrogen oxides and volatile organic compounds react in sunlight.",
      commonSources:
        "It is not usually emitted directly. Its formation involves traffic and industrial emissions reacting in sunlight.",
      whyItMatters:
        "Ground-level ozone can irritate the lungs and make breathing difficult, particularly during outdoor exertion.",
      actions: [
        "Check air-quality conditions before strenuous outdoor exercise.",
        "Consider moving intense outdoor activities to a different time when ozone pollution is elevated.",
        "Reduce exposure near major pollution sources.",
      ],
    },
  ];
}