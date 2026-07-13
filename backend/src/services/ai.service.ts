import { GoogleGenAI, ThinkingLevel } from "@google/genai";
import { AppError } from "../utils/AppError.js";

const genAI = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY as string });

export interface GeneratedQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  topic: string;
}

const buildSystemPrompt = (
  existingTopics: string[],
) => `You are an exam question generator for university-level courses. Given raw text extracted from a past exam paper, generate multiple-choice questions that test the same concepts.

${
  existingTopics.length > 0
    ? `This course already has these topics: ${existingTopics.join(", ")}. Reuse an existing topic name exactly when the question fits it. Only introduce a new topic name if none of the existing ones fit.`
    : "This is the first paper for this course, so establish clear, reusable topic names."
}

Respond with ONLY a JSON array, no preamble, no markdown fences. Each item must match exactly:
{
  "question": string,
  "options": [string, string, string, string],
  "correctIndex": number (0-3),
  "explanation": string,
  "topic": string
}

Generate 3-6 questions per chunk of text, covering distinct concepts. Do not repeat questions across chunks.`;

export const generateQuestionsFromText = async (
  text: string,
  existingTopics: string[] = [],
): Promise<GeneratedQuestion[]> => {
  const response = await genAI.models.generateContent({
    model: "gemini-3.5-flash",
    contents: text,
    config: {
      systemInstruction: buildSystemPrompt(existingTopics),
      thinkingConfig: {
        thinkingLevel: ThinkingLevel.LOW,
      },
    },
  });

  const rawText = response.text;

  if (!rawText) {
    throw new AppError("AI generation returned no usable content", 502);
  }

  const cleaned = rawText.replace(/```json|```/g, "").trim();

  let parsed: GeneratedQuestion[];
  try {
    parsed = JSON.parse(cleaned);
  } catch {
    throw new AppError("AI generation returned malformed JSON", 502);
  }

  if (!Array.isArray(parsed)) {
    throw new AppError("AI generation returned unexpected format", 502);
  }

  return parsed.filter(
    (q) =>
      typeof q.question === "string" &&
      Array.isArray(q.options) &&
      q.options.length === 4 &&
      typeof q.correctIndex === "number" &&
      q.correctIndex >= 0 &&
      q.correctIndex <= 3 &&
      typeof q.explanation === "string" &&
      typeof q.topic === "string",
  );
};
