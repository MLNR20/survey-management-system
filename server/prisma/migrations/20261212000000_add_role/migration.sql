-- CreateTable
CREATE TABLE "Role" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "isDeleted" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "Role_pkey" PRIMARY KEY ("id")
);

-- Partial expression index (not expressible in schema.prisma): names are unique, ignoring case,
-- among roles that are not soft-deleted.
CREATE UNIQUE INDEX "Role_name_key_undeleted" ON "Role"(lower("name")) WHERE NOT "isDeleted";
