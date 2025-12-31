
import { GoogleGenAI, Type, GenerateContentResponse } from "@google/genai";
import { PlantDiagnosis } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const analyzePlantImage = async (base64Image: string): Promise<PlantDiagnosis> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: 'image/jpeg',
              data: base64Image.split(',')[1] || base64Image,
            },
          },
          {
            text: "Analyze this plant or leaf image. Act as a professional plant pathologist. Identify the plant and diagnose any diseases visible. If it's healthy, state that clearly. Provide the diagnosis in a structured format.",
          },
        ],
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            plantName: { type: Type.STRING },
            scientificName: { type: Type.STRING },
            healthStatus: { 
              type: Type.STRING, 
              enum: ['Healthy', 'Diseased', 'Unknown'] 
            },
            diseaseName: { type: Type.STRING },
            confidenceScore: { type: Type.NUMBER },
            symptoms: { 
              type: Type.ARRAY, 
              items: { type: Type.STRING } 
            },
            possibleCauses: { 
              type: Type.ARRAY, 
              items: { type: Type.STRING } 
            },
            treatmentPlan: { 
              type: Type.ARRAY, 
              items: { type: Type.STRING } 
            },
            preventativeMeasures: { 
              type: Type.ARRAY, 
              items: { type: Type.STRING } 
            },
            additionalNotes: { type: Type.STRING },
          },
          required: [
            'plantName', 
            'scientificName', 
            'healthStatus', 
            'confidenceScore', 
            'symptoms', 
            'treatmentPlan'
          ],
        },
      },
    });

    const resultText = response.text;
    if (!resultText) throw new Error("No response from AI");
    
    return JSON.parse(resultText) as PlantDiagnosis;
  } catch (error) {
    console.error("Diagnosis error:", error);
    throw new Error("Failed to analyze the image. Please ensure it's a clear photo of a plant or leaf.");
  }
};
