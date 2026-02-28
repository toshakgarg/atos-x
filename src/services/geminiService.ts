import { GoogleGenAI, Type } from "@google/genai";

// Initialize Gemini API
// The platform injects process.env.GEMINI_API_KEY
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function analyzeTrafficVideo(country: string, filename: string) {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Act as an advanced AI Traffic Analysis Engine. You are processing a CCTV video feed named "${filename}" from a junction in ${country}. 
      Analyze the typical traffic patterns, vehicle types, and potential anomalies for this specific location.
      Return a realistic, real-time analysis report.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            vehicleCount: { type: Type.INTEGER, description: "Total vehicles detected in the frame" },
            avgSpeed: { type: Type.INTEGER, description: "Average speed in km/h" },
            queueLength: { type: Type.INTEGER, description: "Queue length in meters" },
            anomalies: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  type: { type: Type.STRING, description: "Type of anomaly (e.g., Jaywalking, Wrong-Way)" },
                  timestamp: { type: Type.STRING, description: "Time of occurrence (e.g., 00:12)" },
                  severity: { type: Type.STRING, description: "critical or warning" }
                }
              }
            },
            recommendation: { type: Type.STRING, description: "Actionable recommendation based on the analysis" }
          },
          required: ["vehicleCount", "avgSpeed", "queueLength", "anomalies", "recommendation"]
        }
      }
    });

    return JSON.parse(response.text || "{}");
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
}

export async function generateSimulationImpact(scenario: string, country: string) {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Act as an advanced Traffic Simulation Engine (SUMO-style). 
      Calculate the network-wide impact of the following scenario: "${scenario}" in a typical Tier-2 city in ${country}.
      Provide realistic metrics and a strategic recommendation.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            impact: { type: Type.STRING, description: "Overall network impact (e.g., Severe, Moderate, Low)" },
            queueIncrease: { type: Type.STRING, description: "Average queue increase (e.g., +45m, +120m)" },
            delay: { type: Type.STRING, description: "Travel time delay (e.g., +12 mins)" },
            co2Impact: { type: Type.STRING, description: "Environmental impact (e.g., +15% Emissions)" },
            recommendation: { type: Type.STRING, description: "Strategic AI recommendation to mitigate the impact" }
          },
          required: ["impact", "queueIncrease", "delay", "co2Impact", "recommendation"]
        }
      }
    });

    return JSON.parse(response.text || "{}");
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
}

export async function getCountryAnalyticsSummary(country: string) {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Provide a brief, 2-sentence analytical summary of typical traffic challenges and AI optimization opportunities for ${country}.`,
    });
    return response.text;
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Analytics summary unavailable.";
  }
}

export async function chatWithAI(message: string, context: string) {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `You are ATOS-X Assistant, an AI helper for an Autonomous Traffic Optimization System. 
      Context about the current app state: ${context}
      
      User message: ${message}
      
      Provide a helpful, concise response. If the user asks about an error or issue in the app, provide a troubleshooting step or solution. If they ask for recommendations, use the context to suggest traffic optimizations.`,
    });
    return response.text;
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Sorry, I'm having trouble connecting to the AI brain right now.";
  }
}
