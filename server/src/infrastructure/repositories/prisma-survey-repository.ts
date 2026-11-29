import type { NewSurvey, Survey, SurveySummary, UpdateSurvey } from "../../domain/entities/survey.js";
import type { SurveyRepository } from "../../domain/repositories/survey-repository.js";
import type { PrismaClient } from "../../../generated/prisma/client.js";

export class PrismaSurveyRepository implements SurveyRepository {
  constructor(private readonly db: PrismaClient) {}

  async findAll(): Promise<SurveySummary[]> {
    const rows = await this.db.survey.findMany({
      orderBy: { createdAt: "desc" },
      include: { _count: { select: { questions: true, responses: true } } },
    });
    return rows.map(({ _count, ...survey }) => ({
      ...survey,
      questionCount: _count.questions,
      responseCount: _count.responses,
    }));
  }

  async update(id: number, data: UpdateSurvey): Promise<SurveySummary> {
    const { _count, ...survey } = await this.db.survey.update({
      where: { id },
      data,
      include: { _count: { select: { questions: true, responses: true } } },
    });
    return { ...survey, questionCount: _count.questions, responseCount: _count.responses };
  }

  async delete(id: number): Promise<void> {
    await this.db.survey.delete({ where: { id } });
  }

  findById(id: number): Promise<Survey | null> {
    return this.db.survey.findUnique({
      where: { id },
      include: { questions: { orderBy: { position: "asc" } } },
    });
  }

  create(data: NewSurvey): Promise<Survey> {
    return this.db.survey.create({
      data: {
        title: data.title,
        description: data.description,
        isActive: data.isActive,
        questions: {
          create: data.questions.map((q, position) => ({ ...q, position })),
        },
      },
      include: { questions: { orderBy: { position: "asc" } } },
    });
  }
}
