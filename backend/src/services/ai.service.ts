import Anthropic from "@anthropic-ai/sdk";
import { AppError } from "../utils/AppError.js";

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

export interface GeneratedQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  topic: string;
}

const SYSTEM_PROMPT = `You are an exam question generator for university-level courses. Given raw text extracted from a past exam paper, generate multiple-choice questions that test the same concepts.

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
): Promise<GeneratedQuestion[]> => {
  const response = await anthropic.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 4000,
    system: SYSTEM_PROMPT,
    messages: [{ role: "user", content: text }],
  });

  const block = response.content.find((c) => c.type === "text");

  if (!block || block.type !== "text") {
    throw new AppError("AI generation returned no usable content", 502);
  }

  const cleaned = block.text.replace(/```json|```/g, "").trim();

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
