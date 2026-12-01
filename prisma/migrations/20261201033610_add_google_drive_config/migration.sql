/*
  Warnings:

  - The values [DITERBITKAN,DIBATALKAN] on the enum `StatusSuratTugas` will be removed. If these variants are still used in the database, this will fail.

*/
-- AlterEnum
BEGIN;
CREATE TYPE "StatusSuratTugas_new" AS ENUM ('DRAFT', 'MENUNGGU_TTD', 'DIARSIPKAN');
ALTER TABLE "public"."SuratTugas" ALTER COLUMN "status" DROP DEFAULT;
ALTER TABLE "SuratTugas" ALTER COLUMN "status" TYPE "StatusSuratTugas_new" USING ("status"::text::"StatusSuratTugas_new");
ALTER TYPE "StatusSuratTugas" RENAME TO "StatusSuratTugas_old";
ALTER TYPE "StatusSuratTugas_new" RENAME TO "StatusSuratTugas";
DROP TYPE "public"."StatusSuratTugas_old";
ALTER TABLE "SuratTugas" ALTER COLUMN "status" SET DEFAULT 'DRAFT';
COMMIT;

-- CreateTable
CREATE TABLE "GoogleDriveConfig" (
    "id" TEXT NOT NULL,
    "email" TEXT,
    "refreshToken" TEXT,
    "rootFolderId" TEXT,
    "isConnected" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "GoogleDriveConfig_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "GoogleDriveConfig_email_key" ON "GoogleDriveConfig"("email");
