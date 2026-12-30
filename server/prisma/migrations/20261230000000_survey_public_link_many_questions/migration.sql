-- A survey may now have several active questions.
DROP INDEX "Question_one_active_per_survey";

-- The unguessable id in a survey's answer link. Existing surveys each get one.
ALTER TABLE "Survey" ADD COLUMN "publicId" UUID NOT NULL DEFAULT gen_random_uuid();
CREATE UNIQUE INDEX "Survey_publicId_key" ON "Survey"("publicId");
