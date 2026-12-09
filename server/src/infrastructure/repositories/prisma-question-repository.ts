import type { Question, QuestionInput } from "../../domain/entities/survey.js";
import type { QuestionRepository } from "../../domain/repositories/question-repository.js";
import type { Prisma, PrismaClient } from "../../../generated/prisma/client.js";
import { PrismaCrudRepository, type PrismaCrudDelegate } from "./prisma-crud-repository.js";

/** Makes concurrent writes to one survey's questions take turns until the transaction ends. */
const lockSurvey = (tx: Prisma.TransactionClient, surveyId: number) =>
  tx.$queryRaw`SELECT "id" FROM "Survey" WHERE "id" = ${surveyId} FOR UPDATE`;

/** Soft deletes the survey's active question, making room for another one. */
const retireActiveQuestion = (tx: Prisma.TransactionClient, surveyId: number, keepId?: number) =>
  tx.question.updateMany({
    where: { surveyId, isActive: true, isDeleted: false, ...(keepId && { id: { not: keepId } }) },
    data: { isDeleted: true },
  });

/**
 * Adapts `db.question` so that a survey has at most one active question: the one being
 * written replaces it. `delete` only sets `isDeleted`, and deleted rows are invisible to
 * every later read, update and delete.
 */
const questionDelegate = (db: PrismaClient): PrismaCrudDelegate<Question, QuestionInput, QuestionInput> => ({
  create: ({ data }) =>
    db.$transaction(async (tx) => {
      await lockSurvey(tx, data.surveyId);
      await retireActiveQuestion(tx, data.surveyId);
      return tx.question.create({ data });
    }),
  findUnique: ({ where }) => db.question.findUnique({ where: { ...where, isDeleted: false } }),
  findMany: (args) => db.question.findMany({ ...args, where: { isDeleted: false } }),
  // An update can move an active question into a survey that already has one.
  update: ({ where, data }) =>
    db.$transaction(async (tx) => {
      await lockSurvey(tx, data.surveyId);
      const current = await tx.question.findUnique({ where: { ...where, isDeleted: false } });
      if (current?.isActive) await retireActiveQuestion(tx, data.surveyId, where.id);
      return tx.question.update({ where: { ...where, isDeleted: false }, data });
    }),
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
