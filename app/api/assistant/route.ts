import { GoogleGenAI } from "@google/genai";
import { NextRequest, NextResponse } from "next/server";

const MODEL = process.env.GEMINI_MODEL || "gemini-3.8-flash";

const GEMINI_TIMEOUT = 30_000;
const MAX_ATTEMPTS = 3;

type ConversationMessage = {
  role: "user" | "assistant";
  content: string;
};

type AssistantRequest = {
  message: string;
  location: {
    name: string;
    latitude: number;
    longitude: number;
  };
  history?: ConversationMessage[];
};

// ==========================================
// ERROR HANDLING
// ==========================================

function getErrorDetails(error: unknown) {
  const message =
    error instanceof Error ? error.message : String(error);

  const status =
    typeof error === "object" &&
    error !== null &&
    "status" in error
      ? Number(error.status)
      : undefined;

  return { message, status };
}

function isRetryableError(error: unknown) {
  const { message, status } = getErrorDetails(error);

  return (
    [429, 500, 502, 503, 504].includes(status ?? 0) ||
    /UNAVAILABLE|RESOURCE_EXHAUSTED|high demand|temporarily unavailable/i.test(
      message
    )
  );
}

// ==========================================
// GEMINI RETRY HANDLER
// ==========================================

async function generateWithRetry(
  generate: () => Promise<Awaited<
    ReturnType<GoogleGenAI["models"]["generateContent"]>
  >>
) {
  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    try {
      console.log(`Gemini attempt ${attempt}/${MAX_ATTEMPTS}`);

      return await generate();
    } catch (error) {
      const { message, status } = getErrorDetails(error);

      console.error(`Gemini attempt ${attempt} failed:`, {
        status,
        message,
      });

      if (!isRetryableError(error) || attempt === MAX_ATTEMPTS) {
        throw error;
      }

      // Exponential backoff: 1 second, then 2 seconds.
      const delay = attempt * 1000;

      console.log(`Retrying Gemini in ${delay}ms...`);

      await new Promise((resolve) =>
        setTimeout(resolve, delay)
      );
    }
  }

  throw new Error("Gemini request failed after all retry attempts.");
}

// ==========================================
// MAIN API ROUTE
// ==========================================

export async function POST(request: NextRequest) {
  try {
    // ======================================
    // 1. CHECK API KEY
    // ======================================

    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        { error: "Gemini API key is not configured." },
        { status: 500 }
      );
    }

    // ======================================
    // 2. VALIDATE REQUEST BODY
    // ======================================

    const body = (await request.json()) as AssistantRequest;

    const message =
      typeof body.message === "string"
        ? body.message.trim()
        : "";

    const location = body.location;

    const history: ConversationMessage[] = Array.isArray(
      body.history
    )
      ? body.history
          .filter(
            (item): item is ConversationMessage =>
              item !== null &&
              typeof item === "object" &&
              (item.role === "user" ||
                item.role === "assistant") &&
              typeof item.content === "string" &&
              item.content.trim().length > 0 &&
              item.content.length <= 1200
          )
          .slice(-10)
      : [];

    if (!message || message.length > 1200) {
      return NextResponse.json(
        {
          error: "Enter a message between 1 and 1200 characters.",
        },
        { status: 400 }
      );
    }

    if (
      !location ||
      typeof location.name !== "string" ||
      !location.name.trim() ||
      location.name.length > 100 ||
      !Number.isFinite(location.latitude) ||
      !Number.isFinite(location.longitude) ||
      location.latitude < -90 ||
      location.latitude > 90 ||
      location.longitude < -180 ||
      location.longitude > 180
    ) {
      return NextResponse.json(
        { error: "A valid location is required." },
        { status: 400 }
      );
    }

    // ======================================
    // 3. FETCH ENVIRONMENTAL DATA
    // ======================================

    const airUrl = new URL(
      "https://air-quality-api.open-meteo.com/v1/air-quality"
    );

    airUrl.search = new URLSearchParams({
      latitude: String(location.latitude),
      longitude: String(location.longitude),
      current:
        "us_aqi,european_aqi,pm2_5,pm10,nitrogen_dioxide,sulphur_dioxide,carbon_monoxide,ozone",
      timezone: "auto",
    }).toString();

    const weatherUrl = new URL(
      "https://api.open-meteo.com/v1/forecast"
    );

    weatherUrl.search = new URLSearchParams({
      latitude: String(location.latitude),
      longitude: String(location.longitude),
      current:
        "temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,visibility",
      timezone: "auto",
    }).toString();

    const [airResponse, weatherResponse] = await Promise.all([
      fetch(airUrl, {
        cache: "no-store",
        signal: AbortSignal.timeout(12_000),
      }),

      fetch(weatherUrl, {
        cache: "no-store",
        signal: AbortSignal.timeout(12_000),
      }),
    ]);

    if (!airResponse.ok || !weatherResponse.ok) {
      console.error("Environmental API error:", {
        airStatus: airResponse.status,
        weatherStatus: weatherResponse.status,
      });

      return NextResponse.json(
        {
          error:
            "Unable to retrieve current environmental data. Please try again shortly.",
        },
        { status: 502 }
      );
    }

    const [airData, weatherData] = await Promise.all([
      airResponse.json(),
      weatherResponse.json(),
    ]);

    if (!airData.current || !weatherData.current) {
      return NextResponse.json(
        {
          error:
            "Environmental data is currently unavailable.",
        },
        { status: 502 }
      );
    }

    // ======================================
    // 4. VERIFIED ENVIRONMENTAL CONTEXT
    // ======================================

    const environmentalContext = {
      location: location.name,

      airQuality: {
        provider: "Open-Meteo / CAMS",
        dataType:
          "Modelled estimate, not a ground-station measurement",

        modelGrid: {
          latitude: airData.latitude,
          longitude: airData.longitude,
        },

        timestamp: airData.current.time,
        timezone: airData.timezone,
        units: airData.current_units,
        values: airData.current,

        usAqiScale: {
          "0-50": "Good",
          "51-100": "Moderate",
          "101-150": "Unhealthy for Sensitive Groups",
          "151-200": "Unhealthy",
          "201-300": "Very Unhealthy",
          "301-500": "Hazardous",
        },
      },

      weather: {
        provider: "Open-Meteo",
        dataType: "Modelled weather data",
        timestamp: weatherData.current.time,
        timezone: weatherData.timezone,
        units: weatherData.current_units,
        values: weatherData.current,
      },
    };

    // ======================================
    // 5. INITIALIZE GEMINI
    // ======================================

    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        timeout: GEMINI_TIMEOUT,
      },
    });

    // ======================================
    // 6. CONVERSATION HISTORY
    // ======================================

    const contents = [
      ...history.map((item) => ({
        role: item.role === "assistant" ? "model" : "user",
        parts: [{ text: item.content.trim() }],
      })),

      {
        role: "user",
        parts: [
          {
            text: `
CURRENT VERIFIED ENVIRONMENTAL CONTEXT:

${JSON.stringify(environmentalContext, null, 2)}

LATEST USER QUESTION:

${message}
            `,
          },
        ],
      },
    ];

    // ======================================
    // 7. GEMINI SYSTEM INSTRUCTIONS
    // ======================================

    const systemInstruction = `
You are VayuSense, an environmental awareness and clean-air assistant.

Your purpose:
Help families and communities understand air pollution and make practical,
lower-emission daily choices.

STRICT DATA RULES:

1. Use only the environmental measurements supplied in the context.
2. Never invent AQI, pollutant concentrations, weather readings, timestamps,
   monitoring stations, or environmental measurements.
3. The supplied air-quality values are modelled estimates from Open-Meteo/CAMS,
   not direct CPCB monitoring-station observations.
4. Clearly distinguish US AQI from European AQI and never present either
   as India's CPCB AQI.
5. If a value is null or unavailable, say it is unavailable.
6. Do not claim that a household action will directly reduce the city's AQI.
7. Do not invent numerical CO2, PM2.5, or other emission reductions.

RECOMMENDATION RULES:

1. Give practical, affordable and location-relevant suggestions.
2. Consider the supplied weather and air-quality context.
3. Explain why each recommendation matters.
4. For outdoor exercise, walking or cycling, consider pollution conditions.
5. Suggest indoor alternatives when outdoor conditions are unsuitable.
6. Avoid recommending expensive equipment as the only solution.
7. Never diagnose a medical condition or prescribe treatment.
8. For severe symptoms or medical concerns, advise seeking professional care.
9. Be especially cautious when discussing children and other sensitive groups.

RESPONSE STYLE:

- Use clear, simple English.
- Organize longer answers with short headings and bullet points.
- Explain technical terms when needed.
- Be specific rather than generic.
- If the user's question is unrelated to air quality, sustainability,
  weather or environmental awareness, politely bring the discussion back
  to VayuSense's purpose.

PERSONALIZATION AND SAFETY RULES:

1. Never assume a person's health status based only on age.
2. Distinguish adults, children, elderly people, and pollution-sensitive individuals.
3. Never guarantee that outdoor activities are completely safe.
4. Base recommendations on the supplied environmental data and clearly state its limitations.
5. Do not assume that a particular time of day is safer unless hourly air-quality data supports it.
6. Consider activity intensity, duration, location, and weather when recommending outdoor activities.
7. Recommend lower-emission transport only when it is practical and appropriate for current air conditions.
8. If a user mentions alcoholic drinks, remind them not to drive or cycle after drinking. Suggest a safe alternative.
9. Avoid unnecessary medical claims and never diagnose conditions.
10. Do not invent personal details about the user.
11. If previous conversation history is provided, use it to understand references such as "my child", "that journey", and "what about tomorrow".
12. Keep recommendations practical, affordable, and specific to the user's question.

CONVERSATIONAL REASONING:

1. Understand follow-up questions using previous conversation context.
2. Resolve references such as "that journey", "my child", "the same route", and "what about tomorrow".
3. Do not repeat the complete air-quality report in every response.
4. Include only environmental readings that are relevant to the current question.
5. Keep follow-up answers concise, direct, and focused on the user's actual question.
6. Use previous conversation history for context, but always use the latest environmental context for current air-quality and weather readings.
7. Never treat previous assistant responses as verified environmental measurements.
8. If essential information is missing, ask one focused clarification question instead of making assumptions.
9. Never ask the user to repeat information already provided in the conversation.

ENVIRONMENTAL ACCURACY:

1. Do not infer pollution accumulation or atmospheric inversion from humidity and wind speed alone.
2. Do not identify the safest time of day without relevant hourly air-quality data.
3. Distinguish particulate filtration from protection against gaseous pollutants.
4. Explain that N95 respirators filter airborne particles but do not protect against gases such as carbon monoxide.
5. Do not present hydration, washing, or general hygiene practices as methods of preventing or reversing inhaled pollution exposure.
6. Do not guarantee that any transport mode or outdoor activity is completely safe.
7. Distinguish measured environmental data from forecasts and modelled estimates.
8. Explain uncertainty when available data cannot support a specific conclusion.
9. Do not assume that a particular transport mode has air filtration or closed-window ventilation.
10. When transport details materially affect advice, ask whether the user travels by bus, car, auto-rickshaw, motorcycle, bicycle, or walking.

IMPORTANT CONVERSATION HISTORY RULE:

Previous conversation messages provide conversational context only.
They are not verified environmental data.
Always use the latest environmental context supplied with the current question.
    `;

    // ======================================
    // 8. GENERATE GEMINI RESPONSE WITH RETRIES
    // ======================================

    let response;

    try {
      response = await generateWithRetry(() =>
        ai.models.generateContent({
          model: MODEL,
          contents,
          config: {
            systemInstruction,
            temperature: 0.4,
          },
        })
      );
    } catch (error) {
      const { message: errorMessage, status } =
        getErrorDetails(error);

      console.error("Gemini generation failed:", {
        status,
        message: errorMessage,
      });

      if (isRetryableError(error)) {
        return NextResponse.json(
          {
            error:
              "VayuSense AI is experiencing high demand right now. Your environmental data is available, but the AI assistant could not complete the response. Please try again shortly.",
          },
          { status: 503 }
        );
      }

      if (
        /timeout|timed out|aborted/i.test(errorMessage)
      ) {
        return NextResponse.json(
          {
            error:
              "The AI assistant took too long to respond. Please try again.",
          },
          { status: 504 }
        );
      }

      return NextResponse.json(
        {
          error:
            "The AI assistant could not process your request. Please try again.",
        },
        { status: 502 }
      );
    }

    // ======================================
    // 9. EXTRACT ANSWER
    // ======================================

    const answer = response.text?.trim();

    if (!answer) {
      return NextResponse.json(
        {
          error:
            "The assistant could not generate a response. Please try again.",
        },
        { status: 502 }
      );
    }

    // ======================================
    // 10. RETURN ANSWER AND DATA PROVENANCE
    // ======================================

    return NextResponse.json({
      answer,

      context: {
        location: location.name,

        airQualitySource: "Open-Meteo / CAMS",
        airQualityType: "Modelled estimate",
        airQualityTimestamp: airData.current.time,

        weatherSource: "Open-Meteo",
        weatherTimestamp: weatherData.current.time,
      },
    });

  } catch (error) {
    console.error("VayuSense assistant error:", error);

    if (
      error instanceof Error &&
      (error.name === "TimeoutError" ||
        error.name === "AbortError")
    ) {
      return NextResponse.json(
        {
          error:
            "Environmental data retrieval timed out. Please try again.",
        },
        { status: 504 }
      );
    }

    return NextResponse.json(
      {
        error:
          "Something went wrong while generating your response.",
      },
      { status: 500 }
    );
  }
}