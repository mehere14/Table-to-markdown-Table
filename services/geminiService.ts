
import { GoogleGenAI } from "@google/genai";

const getAi = () => new GoogleGenAI({ apiKey: process.env.API_KEY });

export const cleanTableWithAI = async (rawText: string): Promise<string> => {
  const ai = getAi();
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `You are an expert data architect. Your task is to convert unstructured or messy text into a clean, professional Markdown table.

CRITICAL INSTRUCTIONS:
1. Detect the logical structure. If the data appears to be a list where every N items form a row (e.g., Topic, then Concept, then Prompt), group them correctly.
2. Identify headers. Use the first logical set of labels as headers.
3. Fix missing cells. If a row is missing a value, keep the cell empty but maintain the column structure.
4. ONLY return the Markdown table code block. No explanations, no preamble.
5. If the input is already a table but messy, clean up the alignment and formatting.

Data to process:
---
${rawText}
---`,
    config: {
      temperature: 0.1,
    }
  });

  return response.text || "";
};
