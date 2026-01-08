
import { GoogleGenAI, Type } from "@google/genai";
import { InspectionRecord } from "./types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const getAIHealthSummary = async (inspections: InspectionRecord[]) => {
  const prompt = `Analyze the following coal mine inspection data and provide a concise summary in Indonesian. 
  Highlight critical risks, maintenance priorities, and an overall safety assessment.
  
  Data: ${JSON.stringify(inspections)}`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        thinkingConfig: { thinkingBudget: 0 }
      }
    });
    return response.text || "Gagal mendapatkan analisis AI.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Terjadi kesalahan saat menghubungi layanan AI.";
  }
};

export const getCategoricalSchema = {
  type: Type.OBJECT,
  properties: {
    summary: { type: Type.STRING, description: "Ringkasan eksekutif" },
    recommendations: { 
      type: Type.ARRAY, 
      items: { type: Type.STRING },
      description: "Daftar rekomendasi tindakan"
    }
  },
  required: ["summary", "recommendations"]
};
