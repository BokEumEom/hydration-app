import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getHydrationTip = async (currentIntake: number): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Give me a very short, fun, 1-sentence motivation or fact about drinking water. 
      The user has currently drunk ${currentIntake}ml today. 
      Tone: Playful, cute, like the app Waterllama. 
      Do not use emojis.`,
    });
    
    return response.text || "Water is life! Keep drinking.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Great job keeping up with your hydration!";
  }
};