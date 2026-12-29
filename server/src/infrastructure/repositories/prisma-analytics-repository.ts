import type {
  AnalyticsRepository,
  AnswerTally,
  QuestionTally,
} from "../../domain/repositories/analytics-repository.js";
import type { PrismaClient } from "../../../generated/prisma/client.js";

export class PrismaAnalyticsRepository implements AnalyticsRepository {
  constructor(private readonly db: Pick<PrismaClient, "question" | "answer">) {}

  async questionTallies(): Promise<QuestionTally[]> {
    const [questions, totals, values] = await Promise.all([
      this.db.question.findMany({
        where: { isDeleted: false },
        include: { survey: { select: { title: true } } },
        orderBy: [{ surveyId: "asc" }, { position: "asc" }, { id: "asc" }],
      }),
      this.db.answer.groupBy({
        by: ["questionId"],
        where: { question: { isDeleted: false } },
        _count: { _all: true },
      }),
      // Free text is nearly always unique, so it is counted above but not grouped by value.
      this.db.answer.groupBy({
        by: ["questionId", "value"],
        where: { question: { isDeleted: false, category: { not: "DESCRIPTION" } } },
        _count: { _all: true },
      }),
    ]);

    const answerCounts = new Map(totals.map((row) => [row.questionId, row._count._all]));
    const answers = new Map<number, AnswerTally[]>();
    for (const row of values) {
      const tally = { value: row.value, count: row._count._all };
      const list = answers.get(row.questionId);
      if (list) list.push(tally);
      else answers.set(row.questionId, [tally]);
    }

    return questions.map((question) => ({
      id: question.id,
      surveyId: question.surveyId,
      surveyTitle: question.survey.title,
      title: question.title,
      category: question.category,
      options: question.options,
      required: question.required,
      isActive: question.isActive,
      answerCount: answerCounts.get(question.id) ?? 0,
      answers: answers.get(question.id) ?? [],
    }));
  }
}
