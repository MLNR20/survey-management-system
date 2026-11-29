/** LIKERT_SCALE = ordinal 1-5, YES_NO = boolean answer, DESCRIPTION = free-text answer. */
export type QuestionCategory = "LIKERT_SCALE" | "YES_NO" | "DESCRIPTION";

export interface Question {
  id: number;
  surveyId: number;
  title: string;
  category: QuestionCategory;
  required: boolean;
  position: number;
}

export interface Survey {
  id: number;
  title: string;
  description: string | null;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
  questions: Question[];
}

export interface SurveySummary extends Omit<Survey, "questions"> {
  questionCount: number;
  responseCount: number;
}

/** Payload for creating/replacing a standalone question (belongs to an existing survey). */
export type QuestionInput = Omit<Question, "id">;

export interface NewQuestion {
  title: string;
  category: QuestionCategory;
  required: boolean;
}

export interface NewSurvey {
  title: string;
  description: string | null;
  isActive: boolean;
  questions: NewQuestion[];
}

/** Payload for replacing a survey's own fields (questions are managed separately). */
export interface UpdateSurvey {
  title: string;
  description: string | null;
  isActive: boolean;
}
