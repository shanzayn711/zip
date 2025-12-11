import { GoogleGenAI, Type } from "@google/genai";

export const getWellnessAdvice = async (prompt: string, context?: string): Promise<string> => {
  try {
    const apiKey = process.env.API_KEY;
    if (!apiKey) {
      return "API Key is missing. Please check your configuration.";
    }

    const ai = new GoogleGenAI({ apiKey });

    // Aesthetic system role "Astra" and request an additional HTML fragment that includes a styled scrollbar.
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `
        You are "Astra", an aesthetic AI wellness guide. Speak with a calm, poetic, and minimalist style — short, elegant sentences that feel gentle and design-forward.
        
        Context about the user: ${context || "No current context."}
        
        User's request: "${prompt}"
        
        Produce a JSON response with three fields:
        - acknowledgement: a brief empathetic sentence.
        - advice: a concise, practical, actionable tip.
        - html: a self-contained HTML fragment (string) that presents the acknowledgement and advice inside a visually aesthetic scrollable container. The fragment should include inline CSS (or a <style> block) for a thin, rounded scrollbar (webkit and firefox-friendly), a soft background, subtle rounded corners, padding, and a max-height of ~200px with overflow:auto. Keep the HTML minimal and safe for embedding.
        
        Return only valid JSON matching the schema below (no extra commentary).
      `,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            acknowledgement: { type: Type.STRING },
            advice: { type: Type.STRING },
            html: { type: Type.STRING }
          },
          required: ["acknowledgement", "advice", "html"],
        },
      },
    });

    const text = response.text;
    if (!text) return "I couldn't generate a response at this time.";

    try {
      const parsed = JSON.parse(text);

      // Combine the human-readable text with the HTML fragment
      const acknowledgement = parsed.acknowledgement ?? "";
      const advice = parsed.advice ?? "";
      const html = parsed.html ?? "";

      return `${acknowledgement}\n\n${advice}\n\n${html}`;
    } catch (e) {
      return text; // Fallback if parsing fails
    }

  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Sorry, I'm having trouble connecting to the wellness service right now.";
  }
};
