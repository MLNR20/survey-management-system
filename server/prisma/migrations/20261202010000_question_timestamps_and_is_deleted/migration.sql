-- AlterTable
ALTER TABLE "Question" ADD COLUMN     "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "isDeleted" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- Questions were soft-deleted by clearing isActive; carry those over to isDeleted.
UPDATE "Question" SET "isDeleted" = true WHERE "isActive" = false;

-- Prisma sets updatedAt itself, so it has no database default.
ALTER TABLE "Question" ALTER COLUMN "updatedAt" DROP DEFAULT;
