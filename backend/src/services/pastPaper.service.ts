import { Readable } from "node:stream";
import type { Types } from "mongoose";
import type { UploadApiErrorResponse, UploadApiResponse } from "cloudinary";
import { PastPaper, type ExamType } from "../models/PastPaper.model.js";
import { Question } from "../models/Question.model.js";
import { Course } from "../models/Course.model.js";
import { AppError } from "../utils/AppError.js";
import { cloudinary } from "../config/cloudinary.js";
import { extractTextFromPdf, chunkText } from "../utils/pdfExtractor.js";
import { generateQuestionsFromText } from "./ai.service.js";
import { redisClient } from "../config/redis.js";

const GENERATION_LOCK_PREFIX = "lock:paper-gen:";
const LOCK_TTL_SECONDS = 300;
const EXTRACTED_TEXT_PREFIX = "paper-text:";
const EXTRACTED_TEXT_TTL_SECONDS = 24 * 60 * 60;

interface UploadPastPaperInput {
  buffer: Buffer;
  courseId: string;
  year: number;
  semester: number;
  examType: ExamType;
  section?: string;
  uploadedBy: string;
}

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

export const uploadPastPaper = async (input: UploadPastPaperInput) => {
  const course = await Course.findById(input.courseId);
  if (!course) {
    throw new AppError("Course not found", 404);
  }

  const extractedText = await extractTextFromPdf(input.buffer);
  const { url, publicId } = await uploadBufferToCloudinary(
    input.buffer,
    `elimu-prep/past-papers/${input.courseId}`,
  );

  const paper = await PastPaper.create({
    course: input.courseId,
    year: input.year,
    semester: input.semester,
    examType: input.examType,
    section: input.section,
    uploadedBy: input.uploadedBy,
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

    const existingTopics = await Question.distinct("topic", {
      course: paper.course,
    });

    for (const chunk of chunks) {
      const generated = await generateQuestionsFromText(chunk, existingTopics);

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
        if (!existingTopics.includes(q.topic)) {
          existingTopics.push(q.topic);
        }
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

export const listPastPapers = async (
  courseId: string,
  filters: { year?: number; semester?: number; examType?: ExamType },
) => {
  const filter: Record<string, unknown> = { course: courseId };
  if (filters.year) filter.year = filters.year;
  if (filters.semester) filter.semester = filters.semester;
  if (filters.examType) filter.examType = filters.examType;

  return PastPaper.find(filter).sort({ year: -1, semester: -1, createdAt: -1 });
};

export const updatePastPaper = async (
  id: string,
  updates: { title?: string },
) => {
  const paper = await PastPaper.findByIdAndUpdate(
    id,
    { $set: updates },
    { new: true, runValidators: true },
  );
  if (!paper) {
    throw new AppError("Past paper not found", 404);
  }
  return paper;
};

export const deletePastPaper = async (id: string) => {
  const paper = await PastPaper.findById(id);
  if (!paper) {
    throw new AppError("Past paper not found", 404);
  }

  await cloudinary.uploader.destroy(paper.cloudinaryPublicId, {
    resource_type: "raw",
  });

  await Question.deleteMany({ _id: { $in: paper.generatedQuestions } });
  await Course.findByIdAndUpdate(paper.course, {
    $pull: { questionBank: { $in: paper.generatedQuestions } },
  });

  await paper.deleteOne();
};
