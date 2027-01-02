export interface NewAnswer {
  questionId: number;
  value: string;
}

export interface SubmittedResponse {
  id: number;
  submittedAt: Date;
  answers: NewAnswer[];
}

/** One person's answers to a survey. */
export interface NewResponse {
  surveyId: number;
  answers: NewAnswer[];
}
