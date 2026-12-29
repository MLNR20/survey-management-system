import type {
  AnalyticsRepository,
  QuestionTally,
} from "../../domain/repositories/analytics-repository.js";
import type { QuestionCategory } from "../../domain/entities/survey.js";
import type { QuestionAnalyticsDto, QuestionBreakdownDto } from "../dtos/analytics-dto.js";

export interface AnalyticsService {
  questionBreakdown(): Promise<QuestionAnalyticsDto>;
}

const CATEGORIES: QuestionCategory[] = ["LIKERT_SCALE", "YES_NO", "DESCRIPTION", "MULTIPLE_CHOICE"];
const RATINGS = ["1", "2", "3", "4", "5"];
const YES_NO = ["Yes", "No"];
/** Spellings of a yes/no answer, compared in lower case. */
const YES_NO_SPELLINGS = new Map([
  ["yes", "Yes"],
  ["true", "Yes"],
  ["no", "No"],
  ["false", "No"],
]);

/** The answers a question can be given, and how to tell which of them a stored value is. */
function choicesOf({ category, options }: QuestionTally): {
  choices: string[];
  match: (value: string) => string;
} {
  switch (category) {
    case "LIKERT_SCALE":
      return { choices: RATINGS, match: (value) => value.trim() };
    case "YES_NO":
      return {
        choices: YES_NO,
        match: (value) => YES_NO_SPELLINGS.get(value.trim().toLowerCase()) ?? value,
      };
    case "MULTIPLE_CHOICE":
      return { choices: options, match: (value) => value };
    case "DESCRIPTION":
      return { choices: [], match: (value) => value };
  }
}

function breakDown(question: QuestionTally): QuestionBreakdownDto {
  const { choices, match } = choicesOf(question);
  const counts = new Map(choices.map((choice) => [choice, 0]));
  let unmatchedCount = 0;

  for (const { value, count } of question.answers) {
    const choice = match(value);
    const current = counts.get(choice);
    if (current === undefined) unmatchedCount += count;
    else counts.set(choice, current + count);
  }

  const breakdown = [...counts].map(([value, count]) => ({
    value,
    count,
    percentage: question.answerCount === 0 ? 0 : (count / question.answerCount) * 100,
  }));

  let average: number | null = null;
  if (question.category === "LIKERT_SCALE") {
    const rated = breakdown.reduce((sum, entry) => sum + entry.count, 0);
    const total = breakdown.reduce((sum, entry) => sum + Number(entry.value) * entry.count, 0);
    if (rated > 0) average = total / rated;
  }

  return {
    id: question.id,
    surveyId: question.surveyId,
    surveyTitle: question.surveyTitle,
    title: question.title,
    category: question.category,
    required: question.required,
    isActive: question.isActive,
    answerCount: question.answerCount,
    breakdown,
    unmatchedCount,
    average,
  };
}

/** Summarises how every question has been answered. */
export class AnalyticsServiceImpl implements AnalyticsService {
  constructor(private readonly analytics: AnalyticsRepository) {}

  async questionBreakdown(): Promise<QuestionAnalyticsDto> {
    const questions = (await this.analytics.questionTallies()).map(breakDown);
    const answersIn = (list: QuestionBreakdownDto[]) =>
      list.reduce((sum, question) => sum + question.answerCount, 0);

    return {
      questionCount: questions.length,
      answerCount: answersIn(questions),
      categories: CATEGORIES.map((category) => {
        const inCategory = questions.filter((question) => question.category === category);
        return { category, questionCount: inCategory.length, answerCount: answersIn(inCategory) };
      }),
      questions,
    };
  }
}
