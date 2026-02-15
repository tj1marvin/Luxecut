
import { GoogleGenAI, Type } from "@google/genai";

const getAIClient = () => {
  return new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
};

export const getHaircutAdvice = async (prompt: string, imageBase64?: string) => {
  const ai = getAIClient();
  
  if (imageBase64) {
    // Image analysis mode
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          { inlineData: { data: imageBase64, mimeType: 'image/jpeg' } },
          { text: `As a professional hair stylist, analyze this person's face shape and hair texture. Recommend 3 suitable haircuts and provide care tips for their specific type. Prompt: ${prompt}` }
        ]
      }
    });
    return response.text;
  } else {
    // Text only mode
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `You are a world-class professional hair stylist. Provide detailed advice based on the following request: ${prompt}. Be encouraging, stylish, and practical.`
    });
    return response.text;
  }
};

export const getStylistInsights = async () => {
  const ai = getAIClient();
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: "Summarize the latest 2024-2025 men's and women's haircut trends in 3 short bullet points each.",
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          menTrends: { type: Type.ARRAY, items: { type: Type.STRING } },
          womenTrends: { type: Type.ARRAY, items: { type: Type.STRING } }
        },
        required: ["menTrends", "womenTrends"]
      }
    }
  });
  return JSON.parse(response.text || '{}');
};
