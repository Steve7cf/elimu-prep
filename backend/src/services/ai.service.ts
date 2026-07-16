import { GoogleGenAI, ThinkingLevel, Type } from "@google/genai";
import { AppError } from "../utils/AppError.js";

const genAI = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY as string });

const PRIMARY_MODEL = "gemini-3.5-flash";
const FALLBACK_MODEL = "gemini-2.5-flash";

export interface GeneratedQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  topic: string;
}

const buildSystemPrompt = (existingTopics: string[]): string => {
  const topicInstruction =
    existingTopics.length > 0
      ? `This course already has these topics: ${existingTopics.join(", ")}. Reuse an existing topic name exactly when the question fits it. Only introduce a new topic name if none of the existing ones fit.`
      : "This is the first paper for this course, so establish clear, reusable topic names.";

  return `You are an exam question generator for university-level courses. Given raw text extracted from a past exam paper, generate multiple-choice questions that test the same concepts.

${topicInstruction}

Generate 3-6 questions per chunk of text, covering distinct concepts. Do not repeat questions across chunks.`;
};

/**
 * Defines the strict structural schema expected back from the Gemini API.
 * This forces the model to respond in JSON that matches our interface.
 */
const questionResponseSchema = {
  type: Type.ARRAY,
  description: "A list of generated multiple-choice questions.",
  items: {
    type: Type.OBJECT,
    properties: {
      question: { type: Type.STRING, description: "The exam question text." },
      options: {
        type: Type.ARRAY,
        items: { type: Type.STRING },
        description: "Exactly 4 options for answers.",
      },
      correctIndex: {
        type: Type.INTEGER,
        description: "Index of the correct answer (0-3).",
      },
      explanation: {
        type: Type.STRING,
        description: "Detailed explanation of why the correct answer is right.",
      },
      topic: {
        type: Type.STRING,
        description: "The high-level academic topic this question falls under.",
      },
    },
    required: ["question", "options", "correctIndex", "explanation", "topic"],
  },
};

/**
 * Handles the actual API execution, catching 503 errors to try a backup model family
 */
const executeGenerationWithFallback = async (
  text: string,
  existingTopics: string[],
) => {
  const baseConfig = {
    systemInstruction: buildSystemPrompt(existingTopics),
    // Enforcing JSON output at the API level
    responseMimeType: "application/json",
    responseSchema: questionResponseSchema,
  };

  try {
    return await genAI.models.generateContent({
      model: PRIMARY_MODEL,
      contents: text,
      config: {
        ...baseConfig,
        thinkingConfig: {
          thinkingLevel: ThinkingLevel.LOW,
        },
      },
    });
  } catch (err) {
    console.error(`Primary model ${PRIMARY_MODEL} failed:`, err);
    const status = (err as { status?: number })?.status;

    // Fall back to alternative model infrastructure if the primary one is overloaded (503)
    if (status === 503) {
      console.warn(
        `Primary model ${PRIMARY_MODEL} returned 503. Falling back to ${FALLBACK_MODEL}...`,
      );
      try {
        return await genAI.models.generateContent({
          model: FALLBACK_MODEL,
          contents: text,
          config: baseConfig, // Note: gemini-2.5-flash does not utilize thinkingLevel configurations
        });
      } catch (fallbackErr) {
        console.error(
          `Fallback model ${FALLBACK_MODEL} also failed:`,
          fallbackErr,
        );
        throw fallbackErr;
      }
    }

    throw err;
  }
};

export const generateQuestionsFromText = async (
  text: string,
  existingTopics: string[] = [],
): Promise<GeneratedQuestion[]> => {
  let response;

  try {
    response = await executeGenerationWithFallback(text, existingTopics);
  } catch (err) {
    console.error("Gemini generateContent failed:", err);
    const status = (err as { status?: number })?.status;
    if (status === 503) {
      throw new AppError(
        "AI service is currently overloaded across all available models. Please try again in a few minutes.",
        503,
      );
    }
    throw new AppError("AI generation request failed", 502);
  }

  const rawText = response.text;
  if (!rawText) {
    throw new AppError("AI generation returned no usable content", 502);
  }

  let parsed: GeneratedQuestion[];
  try {
    // Because responseMimeType was used, rawText is clean JSON string without markdown code fences
    parsed = JSON.parse(rawText.trim());
  } catch {
    throw new AppError("AI generation returned malformed JSON", 502);
  }

  if (!Array.isArray(parsed)) {
    throw new AppError("AI generation returned unexpected format", 502);
  }

  // Runtime structural validation guard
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
