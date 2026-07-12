import { PDFParse } from "pdf-parse";
import { AppError } from "./AppError.js";

export const extractTextFromPdf = async (buffer: Buffer): Promise<string> => {
  const parser = new PDFParse({ data: buffer });

  try {
    const result = await parser.getText();

    if (!result.text || result.text.trim().length < 50) {
      throw new AppError("Could not extract readable text from PDF", 422);
    }

    return result.text.trim();
  } finally {
    await parser.destroy();
  }
};

export const chunkText = (text: string, maxChars = 8000): string[] => {
  const chunks: string[] = [];
  let start = 0;

  while (start < text.length) {
    chunks.push(text.slice(start, start + maxChars));
    start += maxChars;
  }

  return chunks;
};
