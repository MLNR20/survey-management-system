import type { NewResponse, SubmittedResponse } from "../entities/response.js";

/** Port: stores and reads submitted responses. */
export interface ResponseRepository {
  /** Saves the response and its answers together, or neither. */
  create(response: NewResponse): Promise<void>;
  /** Oldest first. */
  listBySurvey(surveyId: number): Promise<SubmittedResponse[]>;
}
