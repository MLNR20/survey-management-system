import type { Question, QuestionInput } from "../../domain/entities/survey.js";
import type { QuestionRepository } from "../../domain/repositories/question-repository.js";
import type { PrismaClient } from "../../../generated/prisma/client.js";
import { PrismaSoftDeleteRepository } from "./prisma-crud-repository.js";

export class PrismaQuestionRepository
  extends PrismaSoftDeleteRepository<Question, QuestionInput>
  implements QuestionRepository
{
  constructor(db: PrismaClient) {
    super(db.question);
  }
}
