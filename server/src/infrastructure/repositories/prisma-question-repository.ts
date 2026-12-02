import type { Question, QuestionInput } from "../../domain/entities/survey.js";
import type { QuestionRepository } from "../../domain/repositories/question-repository.js";
import type { PrismaClient } from "../../../generated/prisma/client.js";
import { PrismaCrudRepository, type PrismaCrudDelegate } from "./prisma-crud-repository.js";

/**
 * Adapts `db.question` so `delete` only sets `isDeleted`, and deleted rows are invisible
 * to every later read, update and delete. (`isActive` stays a normal on/off flag.)
 */
const questionDelegate = (db: PrismaClient): PrismaCrudDelegate<Question, QuestionInput, QuestionInput> => ({
  create: ({ data }) => db.question.create({ data }),
  findUnique: ({ where }) => db.question.findUnique({ where: { ...where, isDeleted: false } }),
  findMany: (args) => db.question.findMany({ ...args, where: { isDeleted: false } }),
  update: ({ where, data }) => db.question.update({ where: { ...where, isDeleted: false }, data }),
  delete: ({ where }) =>
    db.question.update({ where: { ...where, isDeleted: false }, data: { isDeleted: true } }),
});

export class PrismaQuestionRepository
  extends PrismaCrudRepository<Question, QuestionInput>
  implements QuestionRepository
{
  constructor(db: PrismaClient) {
    super(questionDelegate(db));
  }
}
