import { Readable } from "node:stream";
import type { Types } from "mongoose";
import { PastPaper } from "../models/PastPaper.model.js";
import { Question } from "../models/Question.model.js";
import { Course } from "../models/Course.model.js";
import { AppError } from "../utils/AppError.js";
import { cloudinary } from "../config/cloudinary.js";
import { extractTextFromPdf, chunkText } from "../utils/pdfExtractor.js";
import { generateQuestionsFromText } from "./ai.service.js";
import { redisClient } from "../config/redis.js";
import type { UploadApiErrorResponse, UploadApiResponse } from "cloudinary";

const GENERATION_LOCK_PREFIX = "lock:paper-gen:";
const LOCK_TTL_SECONDS = 300;
const EXTRACTED_TEXT_PREFIX = "paper-text:";
const EXTRACTED_TEXT_TTL_SECONDS = 24 * 60 * 60;

const uploadBufferToCloudinary = (
  buffer: Buffer,
  folder: string,
): Promise<{ url: string; publicId: string }> => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { resource_type: "raw", folder },
      (
        error: UploadApiErrorResponse | undefined,
        result: UploadApiResponse | undefined,
      ) => {
        if (error || !result) return reject(error);
        resolve({ url: result.secure_url, publicId: result.public_id });
      },
    );
    Readable.from(buffer).pipe(stream);
  });
};

export const uploadPastPaper = async (
  buffer: Buffer,
  courseId: string,
  year: number,
  uploadedBy: string,
) => {
  const course = await Course.findById(courseId);
  if (!course) {
    throw new AppError("Course not found", 404);
  }

  const extractedText = await extractTextFromPdf(buffer);
  const { url, publicId } = await uploadBufferToCloudinary(
    buffer,
    `elimu-prep/past-papers/${courseId}`,
  );

  const paper = await PastPaper.create({
    course: courseId,
    year,
    uploadedBy,
    cloudinaryUrl: url,
    cloudinaryPublicId: publicId,
    processingStatus: "pending",
  });

  await redisClient.set(`${EXTRACTED_TEXT_PREFIX}${paper.id}`, extractedText, {
    EX: EXTRACTED_TEXT_TTL_SECONDS,
  });

  return paper;
};

export const triggerQuestionGeneration = async (
  paperId: string,
  requestedBy: string,
) => {
  const lockKey = `${GENERATION_LOCK_PREFIX}${paperId}`;
  const acquired = await redisClient.set(lockKey, "1", {
    EX: LOCK_TTL_SECONDS,
    NX: true,
  });

  if (!acquired) {
    throw new AppError(
      "Question generation already in progress for this paper",
      409,
    );
  }

  const paper = await PastPaper.findById(paperId);
  if (!paper) {
    await redisClient.del(lockKey);
    throw new AppError("Past paper not found", 404);
  }

  if (paper.processingStatus === "completed") {
    await redisClient.del(lockKey);
    throw new AppError("Questions already generated for this paper", 409);
  }

  paper.processingStatus = "processing";
  await paper.save();

  try {
    const cachedText = await redisClient.get(
      `${EXTRACTED_TEXT_PREFIX}${paperId}`,
    );

    const text =
      cachedText ??
      (await (async () => {
        const pdfResponse = await fetch(paper.cloudinaryUrl);
        const arrayBuffer = await pdfResponse.arrayBuffer();
        return extractTextFromPdf(Buffer.from(arrayBuffer));
      })());

    const chunks = chunkText(text);
    const generatedQuestionIds: Types.ObjectId[] = [];

    for (const chunk of chunks) {
      const generated = await generateQuestionsFromText(chunk);

      for (const q of generated) {
        const question = await Question.create({
          course: paper.course,
          topic: q.topic,
          text: q.question,
          options: q.options,
          correctIndex: q.correctIndex,
          explanation: q.explanation,
          source: "ai",
          approved: false,
          createdBy: requestedBy,
        });

        generatedQuestionIds.push(question._id);
      }
    }

    paper.generatedQuestions = generatedQuestionIds;
    paper.processingStatus = "completed";
    await paper.save();

    await Course.findByIdAndUpdate(paper.course, {
      $push: { questionBank: { $each: generatedQuestionIds } },
    });

    await redisClient.del(`${EXTRACTED_TEXT_PREFIX}${paperId}`);

    return paper;
  } catch (err) {
    paper.processingStatus = "failed";
    paper.processingError =
      err instanceof Error ? err.message : "Unknown error";
    await paper.save();
    throw err;
  } finally {
    await redisClient.del(lockKey);
  }
};

export const getPastPaper = async (id: string) => {
  const paper = await PastPaper.findById(id).populate("generatedQuestions");
  if (!paper) {
    throw new AppError("Past paper not found", 404);
  }
  return paper;
};

export const listPastPapers = async (courseId: string) => {
  return PastPaper.find({ course: courseId }).sort({ year: -1, createdAt: -1 });
};
