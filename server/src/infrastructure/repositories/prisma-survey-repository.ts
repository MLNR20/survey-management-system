import type { NewSurvey, Survey, SurveySummary, UpdateSurvey } from "../../domain/entities/survey.js";
import type { SurveyRepository } from "../../domain/repositories/survey-repository.js";
import type { PrismaClient } from "../../../generated/prisma/client.js";
import { PrismaCrudRepository, type PrismaCrudDelegate } from "./prisma-crud-repository.js";

/** Leaves soft-deleted questions out of a survey's question list and count. */
const activeQuestions = { where: { isDeleted: false } } as const;

export const withCounts = { _count: { select: { questions: activeQuestions, responses: true } } } as const;
const withQuestions = {
  questions: { ...activeQuestions, orderBy: [{ position: "asc" as const }, { id: "asc" as const }] },
};

export const toSummary = <T extends { _count: { questions: number; responses: number } }>({
  _count,
  ...survey
}: T) => ({ ...survey, questionCount: _count.questions, responseCount: _count.responses });

/** Adapts `db.survey` to the generic contract, loading the relations each operation returns. */
const surveyDelegate = (
  db: PrismaClient,
): PrismaCrudDelegate<Survey, NewSurvey, UpdateSurvey, SurveySummary> => ({
  // Surveys are listed newest first, so the generic id ordering is deliberately ignored.
  findMany: async () => {
    const rows = await db.survey.findMany({ orderBy: { createdAt: "desc" }, include: withCounts });
    return rows.map(toSummary);
  },
  findUnique: ({ where }) => db.survey.findUnique({ where, include: withQuestions }),
  create: ({ data }) =>
    db.survey.create({
      data: {
        title: data.title,
        subheader: data.subheader,
        isActive: data.isActive,
        questions: {
          create: data.questions.map((q, position) => ({ ...q, position })),
        },
      },
      include: withQuestions,
    }),
  update: async ({ where, data }) =>
    toSummary(await db.survey.update({ where, data, include: withCounts })),
  delete: ({ where }) => db.survey.delete({ where }),
});

export class PrismaSurveyRepository
  extends PrismaCrudRepository<Survey, NewSurvey, UpdateSurvey, SurveySummary>
  implements SurveyRepository
{
  constructor(private readonly db: PrismaClient) {
    super(surveyDelegate(db));
  }

  findByPublicId(publicId: string): Promise<Survey | null> {
    return this.db.survey.findUnique({ where: { publicId }, include: withQuestions });
  }
}
