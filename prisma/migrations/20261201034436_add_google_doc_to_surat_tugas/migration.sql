/*
  Warnings:

  - A unique constraint covering the columns `[googleDocId]` on the table `SuratTugas` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "SuratTugas" ADD COLUMN     "googleDocId" TEXT,
ADD COLUMN     "googleDocUpdatedAt" TIMESTAMP(3);

-- CreateIndex
CREATE UNIQUE INDEX "SuratTugas_googleDocId_key" ON "SuratTugas"("googleDocId");
