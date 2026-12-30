import type { NewSurvey, Survey, SurveySummary, UpdateSurvey } from "../entities/survey.js";
import type { CrudRepository } from "./crud-repository.js";

/** Port: the application layer depends on this, infrastructure implements it. */
export interface SurveyRepository
  extends CrudRepository<Survey, NewSurvey, UpdateSurvey, SurveySummary> {
  /** Also removes the survey's questions and responses (cascade). */
  delete(id: number): Promise<void>;
  findByPublicId(publicId: string): Promise<Survey | null>;
}
