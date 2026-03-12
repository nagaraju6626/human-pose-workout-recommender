import { GoogleGenAI } from "@google/genai";
import { WorkoutSession } from "../types";

// Helper to get the API key from Vite environment variables
const getApiKey = () => {
  // Standard Vite way to access env variables
  return (import.meta as any).env?.VITE_GEMINI_API_KEY || "";
};

export async function generateWorkoutSummary(session: WorkoutSession) {
  const apiKey = getApiKey();
  
  if (!apiKey) {
    console.warn("VITE_GEMINI_API_KEY not found in environment. Using fallback summary.");
    return getFallbackSummary(session);
  }

  try {
    const ai = new GoogleGenAI({ apiKey });

    const prompt = `
      As an AI Fitness Assistant, analyze this workout session and provide a summary report and recommendations.
      
      User Profile:
      - Name: ${session.userProfile.fullName}
      - Age: ${session.userProfile.age}
      - Fitness Level: ${session.userProfile.fitnessLevel}
      
      Workout Stats:
      ${session.stats.map(s => `- ${s.exerciseType}: ${s.reps} reps, ${s.accuracy}% accuracy`).join('\n')}
      
      Please provide:
      1. A summary of the performance.
      2. Posture correction tips based on the accuracy.
      3. 3 recommended exercises for the next session suitable for their ${session.userProfile.fitnessLevel} level.
      
      Format the response as JSON with keys: "summary", "tips" (array), "recommendations" (array of objects with "name" and "reason").
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: { responseMimeType: "application/json" }
    });
    
    // Use .text property as per @google/genai SDK
    const text = response.text;
    
    if (!text || text.trim() === "") {
      console.error("Gemini returned an empty response.");
      return getFallbackSummary(session);
    }
    
    try {
      return JSON.parse(text);
    } catch (parseError) {
      console.error("Error parsing Gemini JSON response:", parseError);
      return getFallbackSummary(session);
    }
  } catch (error) {
    console.error("Error calling Gemini API:", error);
    return getFallbackSummary(session);
  }
}

function getFallbackSummary(session: WorkoutSession) {
  const totalReps = session.stats.reduce((acc, s) => acc + s.reps, 0);
  const avgAccuracy = session.stats.reduce((acc, s) => acc + s.accuracy, 0) / (session.stats.length || 1);
  
  return {
    summary: `Great job today, ${session.userProfile.fullName}! You completed ${totalReps} total repetitions with an average accuracy of ${avgAccuracy.toFixed(1)}%. You're showing consistent effort in your ${session.userProfile.fitnessLevel} training.`,
    tips: [
      "Focus on slow, controlled movements to improve accuracy.",
      "Ensure you're breathing rhythmically with each repetition.",
      "Keep your core engaged throughout the entire exercise."
    ],
    recommendations: [
      { name: "Plank Hold", reason: "To build core stability for better overall form." },
      { name: "Bodyweight Lunges", reason: "To improve lower body balance and strength." },
      { name: "Glute Bridges", reason: "To strengthen your posterior chain and support your back." }
    ]
  };
}
