import type { NewSurvey, Survey, SurveySummary, UpdateSurvey } from "../entities/survey.js";

/** Port: the application layer depends on this, infrastructure implements it. */
export interface SurveyRepository {
  findAll(): Promise<SurveySummary[]>;
  findById(id: number): Promise<Survey | null>;
  create(data: NewSurvey): Promise<Survey>;
  update(id: number, data: UpdateSurvey): Promise<SurveySummary>;
  /** Also removes the survey's questions and responses (cascade). */
  delete(id: number): Promise<void>;
}
