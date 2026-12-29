import type { QuestionCategory } from "../entities/survey.js";

/** How many times one value was given as the answer to a question. */
export interface AnswerTally {
  value: string;
  count: number;
}

export interface QuestionTally {
  id: number;
  surveyId: number;
  surveyTitle: string;
  title: string;
  category: QuestionCategory;
  /** Choices in display order; empty unless the category is MULTIPLE_CHOICE. */
  options: string[];
  required: boolean;
  isActive: boolean;
  answerCount: number;
  /** Answers grouped by value; empty for DESCRIPTION questions, whose text is not read. */
  answers: AnswerTally[];
}

/** Port: reads what analytics are computed from. */
export interface AnalyticsRepository {
  /** Every undeleted question, ordered by survey and then by position. */
  questionTallies(): Promise<QuestionTally[]>;
}
