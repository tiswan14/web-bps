/*
  Warnings:

  - The values [MENUNGGU_TTD] on the enum `StatusSuratTugas` will be removed. If these variants are still used in the database, this will fail.
  - You are about to drop the column `suratTugasId` on the `ArsipDokumen` table. All the data in the column will be lost.

*/
-- AlterEnum
BEGIN;
CREATE TYPE "StatusSuratTugas_new" AS ENUM ('DRAFT', 'DIARSIPKAN');
ALTER TABLE "public"."SuratTugas" ALTER COLUMN "status" DROP DEFAULT;
ALTER TABLE "SuratTugas" ALTER COLUMN "status" TYPE "StatusSuratTugas_new" USING ("status"::text::"StatusSuratTugas_new");
ALTER TYPE "StatusSuratTugas" RENAME TO "StatusSuratTugas_old";
ALTER TYPE "StatusSuratTugas_new" RENAME TO "StatusSuratTugas";
DROP TYPE "public"."StatusSuratTugas_old";
ALTER TABLE "SuratTugas" ALTER COLUMN "status" SET DEFAULT 'DRAFT';
COMMIT;

-- DropForeignKey
ALTER TABLE "ArsipDokumen" DROP CONSTRAINT "ArsipDokumen_suratTugasId_fkey";

-- DropIndex
DROP INDEX "ArsipDokumen_suratTugasId_key";

-- AlterTable
ALTER TABLE "ArsipDokumen" DROP COLUMN "suratTugasId",
ADD COLUMN     "sumberDokumenId" TEXT,
ADD COLUMN     "sumberModul" VARCHAR(100);
