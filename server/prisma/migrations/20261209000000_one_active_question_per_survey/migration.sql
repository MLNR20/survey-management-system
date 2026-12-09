-- Keep each survey's newest active question and soft delete the others.
UPDATE "Question" AS q SET "isDeleted" = true, "updatedAt" = CURRENT_TIMESTAMP
WHERE q."isActive" AND NOT q."isDeleted" AND EXISTS (
  SELECT 1 FROM "Question" AS newer
  WHERE newer."surveyId" = q."surveyId" AND newer."isActive" AND NOT newer."isDeleted" AND newer."id" > q."id"
);

-- Partial unique index (not expressible in schema.prisma): one active question per survey.
CREATE UNIQUE INDEX "Question_one_active_per_survey" ON "Question"("surveyId") WHERE "isActive" AND NOT "isDeleted";
