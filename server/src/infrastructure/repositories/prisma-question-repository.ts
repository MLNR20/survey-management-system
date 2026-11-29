import type { Question, QuestionInput } from "../../domain/entities/survey.js";
import type { QuestionRepository } from "../../domain/repositories/question-repository.js";
import type { PrismaClient } from "../../../generated/prisma/client.js";
import { PrismaCrudRepository } from "./prisma-crud-repository.js";

export class PrismaQuestionRepository
  extends PrismaCrudRepository<Question, QuestionInput>
  implements QuestionRepository
{
  constructor(db: PrismaClient) {
    super(db.question);
  }
}
