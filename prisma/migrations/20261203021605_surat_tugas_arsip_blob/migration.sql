/*
  Warnings:

  - You are about to drop the column `googleDocId` on the `SuratTugas` table. All the data in the column will be lost.
  - You are about to drop the column `googleDocUpdatedAt` on the `SuratTugas` table. All the data in the column will be lost.

*/
-- DropIndex
DROP INDEX "SuratTugas_googleDocId_key";

-- AlterTable
ALTER TABLE "SuratTugas" DROP COLUMN "googleDocId",
DROP COLUMN "googleDocUpdatedAt";

-- CreateTable
CREATE TABLE "SuratTugasArsip" (
    "id" TEXT NOT NULL,
    "suratTugasId" TEXT NOT NULL,
    "pathname" TEXT NOT NULL,
    "namaFile" VARCHAR(255) NOT NULL,
    "mimeType" VARCHAR(100) NOT NULL,
    "ukuran" BIGINT NOT NULL,
    "uploadedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SuratTugasArsip_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "SuratTugasArsip_suratTugasId_key" ON "SuratTugasArsip"("suratTugasId");

-- CreateIndex
CREATE UNIQUE INDEX "SuratTugasArsip_pathname_key" ON "SuratTugasArsip"("pathname");

-- AddForeignKey
ALTER TABLE "SuratTugasArsip" ADD CONSTRAINT "SuratTugasArsip_suratTugasId_fkey" FOREIGN KEY ("suratTugasId") REFERENCES "SuratTugas"("id") ON DELETE CASCADE ON UPDATE CASCADE;
