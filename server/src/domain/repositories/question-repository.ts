import type { Question, QuestionInput } from "../entities/survey.js";
import type { CrudRepository } from "./crud-repository.js";

/** `delete` is a soft delete: the question and its answers are kept, but it is no longer returned. */
export interface QuestionRepository extends CrudRepository<Question, QuestionInput> {}
