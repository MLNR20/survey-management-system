-- AlterEnum
ALTER TYPE "QuestionCategory" ADD VALUE 'MULTIPLE_CHOICE';

-- AlterTable
ALTER TABLE "Question" ADD COLUMN     "options" TEXT[] DEFAULT ARRAY[]::TEXT[];
