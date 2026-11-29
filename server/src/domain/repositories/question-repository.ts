import type { Question, QuestionInput } from "../entities/survey.js";
import type { CrudRepository } from "./crud-repository.js";

export interface QuestionRepository extends CrudRepository<Question, QuestionInput> {}
