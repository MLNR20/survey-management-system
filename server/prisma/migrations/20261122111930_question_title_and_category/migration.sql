/*
  Warnings:

  - You are about to drop the column `options` on the `Question` table. All the data in the column will be lost.
  - You are about to drop the column `text` on the `Question` table. All the data in the column will be lost.
  - You are about to drop the column `type` on the `Question` table. All the data in the column will be lost.
  - Added the required column `category` to the `Question` table without a default value. This is not possible if the table is not empty.
  - Added the required column `title` to the `Question` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "QuestionCategory" AS ENUM ('LIKERT_SCALE', 'YES_NO', 'DESCRIPTION');

-- AlterTable
ALTER TABLE "Question" DROP COLUMN "options",
DROP COLUMN "text",
DROP COLUMN "type",
ADD COLUMN     "category" "QuestionCategory" NOT NULL,
ADD COLUMN     "title" TEXT NOT NULL;

-- DropEnum
DROP TYPE "QuestionType";
