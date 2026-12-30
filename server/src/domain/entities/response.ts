export interface NewAnswer {
  questionId: number;
  value: string;
}

/** One person's answers to a survey. */
export interface NewResponse {
  surveyId: number;
  answers: NewAnswer[];
}
