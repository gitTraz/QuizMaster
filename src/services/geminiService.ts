import { GoogleGenAI, Type } from "@google/genai";
import { Difficulty, Question } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });

export async function generateQuizQuestions(category: string, difficulty: Difficulty): Promise<Question[]> {
  const model = "gemini-3-flash-preview";
  
  const prompt = `Génère 5 questions de quiz sur le thème "${category}" avec un niveau de difficulté "${difficulty}". 
  Les questions doivent être variées et éducatives. 
  Pour chaque question, fournis 4 options de réponse, la bonne réponse, et une courte explication pédagogique.`;

  const response = await ai.models.generateContent({
    model,
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            id: { type: Type.STRING },
            text: { type: Type.STRING, description: "Le texte de la question" },
            options: { 
              type: Type.ARRAY, 
              items: { type: Type.STRING },
              description: "4 options de réponse"
            },
            correctAnswer: { type: Type.STRING, description: "La réponse exacte parmi les options" },
            explanation: { type: Type.STRING, description: "Une explication courte du pourquoi c'est la bonne réponse" }
          },
          required: ["id", "text", "options", "correctAnswer", "explanation"]
        }
      }
    }
  });

  try {
    const questions = JSON.parse(response.text || "[]");
    return questions;
  } catch (error) {
    console.error("Failed to parse quiz questions:", error);
    return [];
  }
}
