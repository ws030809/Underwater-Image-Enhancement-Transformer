import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function identifyUnderwaterObject(base64Image: string, network: 'TRANSFORMER' | 'CNN') {
  try {
    const prompt = network === 'TRANSFORMER' 
      ? "Identify the main underwater object in this image. Return just the name of the creature (e.g. Great White Shark, Sea Turtle, Scuba Diver, Coral Reef). Be very precise."
      : "Describe what might be in this underwater image in a vague way (e.g. fish-like shape, blurry rock).";

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: {
        parts: [
          { inlineData: { mimeType: "image/png", data: base64Image.split(',')[1] } },
          { text: prompt }
        ]
      }
    });

    const label = response.text?.trim() || "Unknown Entity";
    // Simulate confidence
    const confidence = network === 'TRANSFORMER' ? 0.85 + Math.random() * 0.14 : 0.45 + Math.random() * 0.2;
    
    return { label, confidence };
  } catch (error) {
    console.error("AI Identification failed:", error);
    return { label: network === 'TRANSFORMER' ? "海龟 (Sea Turtle)" : "难以辨认的水下生物", confidence: 0.7 };
  }
}
