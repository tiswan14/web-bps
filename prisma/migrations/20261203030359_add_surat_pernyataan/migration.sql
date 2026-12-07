-- CreateEnum
CREATE TYPE "StatusSuratPernyataan" AS ENUM ('DRAFT', 'DIARSIPKAN');

-- DropIndex
DROP INDEX "SuratPernyataan_nomorSurat_key";

-- AlterTable
ALTER TABLE "SuratPernyataan" ADD COLUMN     "keterangan" TEXT,
ADD COLUMN     "status" "StatusSuratPernyataan" NOT NULL DEFAULT 'DRAFT';

-- CreateTable
CREATE TABLE "SuratPernyataanArsip" (
    "id" TEXT NOT NULL,
    "suratPernyataanId" TEXT NOT NULL,
    "pathname" TEXT NOT NULL,
    "namaFile" VARCHAR(255) NOT NULL,
    "mimeType" VARCHAR(100) NOT NULL,
    "ukuran" BIGINT NOT NULL,
    "uploadedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SuratPernyataanArsip_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "SuratPernyataanArsip_suratPernyataanId_key" ON "SuratPernyataanArsip"("suratPernyataanId");

-- CreateIndex
CREATE UNIQUE INDEX "SuratPernyataanArsip_pathname_key" ON "SuratPernyataanArsip"("pathname");

-- CreateIndex
CREATE INDEX "SuratPernyataan_tanggalSurat_idx" ON "SuratPernyataan"("tanggalSurat");

-- CreateIndex
CREATE INDEX "SuratPernyataan_status_idx" ON "SuratPernyataan"("status");

-- AddForeignKey
ALTER TABLE "SuratPernyataanArsip" ADD CONSTRAINT "SuratPernyataanArsip_suratPernyataanId_fkey" FOREIGN KEY ("suratPernyataanId") REFERENCES "SuratPernyataan"("id") ON DELETE CASCADE ON UPDATE CASCADE;
