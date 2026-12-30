import type { BaseEntity } from "./base-entity.js";

/**
 * LIKERT_SCALE = ordinal 1-5, YES_NO = boolean answer, DESCRIPTION = free-text answer,
 * MULTIPLE_CHOICE = one of the question's own choices.
 */
export type QuestionCategory = "LIKERT_SCALE" | "YES_NO" | "DESCRIPTION" | "MULTIPLE_CHOICE";

/** How many choices a MULTIPLE_CHOICE question may offer. */
export const MIN_CHOICES = 2;
export const MAX_CHOICES = 5;

export interface Question extends BaseEntity {
  surveyId: number;
  title: string;
  category: QuestionCategory;
  /** Choices in display order; empty unless the category is MULTIPLE_CHOICE. */
  options: string[];
  required: boolean;
  position: number;
  /** Soft delete flag: deleted questions stay in the database but are hidden everywhere. */
  isDeleted: boolean;
}

export interface Survey extends BaseEntity {
  /** Unguessable id used in the link that lets anyone answer the survey. */
  publicId: string;
  title: string;
  subheader: string | null;
  /** One survey has many questions. */
  questions: Question[];
}

export interface SurveySummary extends Omit<Survey, "questions"> {
  questionCount: number;
  responseCount: number;
}

/** Payload for creating/replacing a standalone question (belongs to an existing survey). */
export type QuestionInput = Pick<
  Question,
  "surveyId" | "title" | "category" | "options" | "required" | "position"
>;

export interface NewQuestion {
  title: string;
  category: QuestionCategory;
  options: string[];
  required: boolean;
}

export interface NewSurvey {
  title: string;
  subheader: string | null;
  isActive: boolean;
  questions: NewQuestion[];
}

/** Payload for replacing a survey's own fields (questions are managed separately). */
export interface UpdateSurvey {
  title: string;
  subheader: string | null;
  isActive: boolean;
}
