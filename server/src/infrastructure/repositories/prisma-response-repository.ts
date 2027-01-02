import type { NewResponse, SubmittedResponse } from "../../domain/entities/response.js";
import type { ResponseRepository } from "../../domain/repositories/response-repository.js";
import type { PrismaClient } from "../../../generated/prisma/client.js";

export class PrismaResponseRepository implements ResponseRepository {
  constructor(private readonly db: Pick<PrismaClient, "response">) {}

  async create({ surveyId, answers }: NewResponse): Promise<void> {
    // A nested write runs in one transaction.
    await this.db.response.create({ data: { surveyId, answers: { create: answers } } });
  }

  listBySurvey(surveyId: number): Promise<SubmittedResponse[]> {
    return this.db.response.findMany({
      where: { surveyId },
      orderBy: [{ submittedAt: "asc" }, { id: "asc" }],
      select: { id: true, submittedAt: true, answers: { select: { questionId: true, value: true } } },
    });
  }
}
