export type AirIntelligence = {
  aqi: number | null;
  category: string;
  level: "good" | "moderate" | "sensitive" | "unhealthy" | "very-unhealthy" | "hazardous" | "unknown";
  summary: string;
  affectedGroups: string;
  recommendations: string[];
};

export function getAirIntelligence(
  aqi?: number | null
): AirIntelligence {
  if (
    aqi === undefined ||
    aqi === null ||
    !Number.isFinite(aqi) ||
    aqi < 0
  ) {
    return {
      aqi: null,
      category: "Unavailable",
      level: "unknown",
      summary: "Air-quality information is currently unavailable.",
      affectedGroups: "No assessment available.",
      recommendations: [
        "Check again when updated air-quality data is available.",
        "Follow local air-quality advisories.",
      ],
    };
  }

  if (aqi <= 50) {
    return {
      aqi,
      category: "Good",
      level: "good",
      summary:
        "Air quality is satisfactory, with little potential for health concern.",
      affectedGroups: "The general population.",
      recommendations: [
        "Normal outdoor activities are generally suitable.",
        "Continue checking air quality as conditions can change.",
      ],
    };
  }

  if (aqi <= 100) {
    return {
      aqi,
      category: "Moderate",
      level: "moderate",
      summary:
        "Air quality is generally acceptable, although unusually sensitive people may experience effects.",
      affectedGroups:
        "People unusually sensitive to air pollution.",
      recommendations: [
        "Most people can continue normal outdoor activities.",
        "Sensitive individuals should consider shorter or less intense outdoor activities if they experience symptoms.",
        "Pay attention to coughing or breathing discomfort.",
      ],
    };
  }

  if (aqi <= 150) {
    return {
      aqi,
      category: "Unhealthy for Sensitive Groups",
      level: "sensitive",
      summary:
        "Sensitive groups may experience health effects, while the general population is less likely to be affected.",
      affectedGroups:
        "Children, older adults, people with heart or lung conditions, and people active outdoors.",
      recommendations: [
        "Sensitive groups should make prolonged outdoor activities shorter and less intense.",
        "Take more breaks during outdoor activities.",
        "Consider moving strenuous outdoor exercise indoors.",
        "People with asthma should follow their existing asthma action plan.",
      ],
    };
  }

  if (aqi <= 200) {
    return {
      aqi,
      category: "Unhealthy",
      level: "unhealthy",
      summary:
        "Some people may experience health effects. Sensitive groups may experience more serious effects.",
      affectedGroups: "Everyone, especially sensitive groups.",
      recommendations: [
        "Sensitive groups should avoid prolonged or intense outdoor activities.",
        "Everyone else should reduce prolonged or intense outdoor exertion.",
        "Consider rescheduling strenuous outdoor activities.",
        "Take breaks and avoid exercising near busy roads.",
      ],
    };
  }

  if (aqi <= 300) {
    return {
      aqi,
      category: "Very Unhealthy",
      level: "very-unhealthy",
      summary:
        "The risk of health effects is increased for everyone.",
      affectedGroups: "Everyone.",
      recommendations: [
        "Sensitive groups should avoid outdoor physical activity.",
        "Everyone else should avoid prolonged or intense outdoor exertion.",
        "Consider moving outdoor activities indoors or rescheduling them.",
        "Follow local public-health advisories.",
      ],
    };
  }

  return {
    aqi,
    category: "Hazardous",
    level: "hazardous",
    summary:
      "Air quality has reached an emergency-level health concern.",
    affectedGroups: "Everyone.",
    recommendations: [
      "Avoid outdoor physical activity.",
      "Sensitive groups should remain indoors and keep activity levels low.",
      "Reduce indoor pollution sources where possible.",
      "Follow local authority and public-health instructions.",
    ],
  };
}