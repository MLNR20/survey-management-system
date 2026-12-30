import type { Survey } from "../../domain/entities/survey.js";
import { NotFoundError } from "../../domain/errors.js";
import type { SurveyRepository } from "../../domain/repositories/survey-repository.js";

/** The survey behind an answer link, with only the questions that are being asked. */
export async function findOpenSurvey(surveys: SurveyRepository, publicId: string): Promise<Survey> {
  const survey = await surveys.findByPublicId(publicId);
  // An inactive survey looks the same as a missing one, so a link reveals nothing once closed.
  if (!survey?.isActive) throw new NotFoundError("This survey is not available");
  return { ...survey, questions: survey.questions.filter((question) => question.isActive) };
}
