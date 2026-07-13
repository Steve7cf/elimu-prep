export interface RawQuestion {
  _id: string;
  course: string;
  topic: string;
  text: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  source: "ai" | "manual";
  approved: boolean;
  createdBy: string;
  approvedBy?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Question {
  id: string;
  courseId: string;
  topic: string;
  text: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  source: "ai" | "manual";
  approved: boolean;
  createdBy: string;
  approvedBy?: string;
  createdAt: string;
  updatedAt: string;
}

export function mapQuestion(raw: RawQuestion): Question {
  return {
    id: raw._id,
    courseId: raw.course,
    topic: raw.topic,
    text: raw.text,
    options: raw.options,
    correctIndex: raw.correctIndex,
    explanation: raw.explanation,
    source: raw.source,
    approved: raw.approved,
    createdBy: raw.createdBy,
    approvedBy: raw.approvedBy,
    createdAt: raw.createdAt,
    updatedAt: raw.updatedAt,
  };
}
