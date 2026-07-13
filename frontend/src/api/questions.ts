import { api } from "./axios";
import type { Question, RawQuestion } from "../types/question";
import { mapQuestion } from "../types/question";

export async function listQuestions(courseId: string): Promise<Question[]> {
  const { data } = await api.get<{ questions: RawQuestion[] }>(
    `/courses/${courseId}/questions`,
  );
  return data.questions.map(mapQuestion);
}

export async function approveQuestion(
  courseId: string,
  questionId: string,
): Promise<Question> {
  const { data } = await api.patch<{ question: RawQuestion }>(
    `/courses/${courseId}/questions/${questionId}/approve`,
  );
  return mapQuestion(data.question);
}
