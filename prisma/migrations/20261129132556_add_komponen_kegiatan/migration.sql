/*
  Warnings:

  - You are about to drop the column `hargaSatuan` on the `Kegiatan` table. All the data in the column will be lost.
  - You are about to drop the column `jenisPekerjaan` on the `Kegiatan` table. All the data in the column will be lost.
  - You are about to drop the column `satuan` on the `Kegiatan` table. All the data in the column will be lost.
  - Added the required column `tahunAnggaran` to the `Kegiatan` table without a default value. This is not possible if the table is not empty.

*/
-- DropIndex
DROP INDEX "Kegiatan_jenisPekerjaan_idx";

-- AlterTable
ALTER TABLE "Kegiatan" DROP COLUMN "hargaSatuan",
DROP COLUMN "jenisPekerjaan",
DROP COLUMN "satuan",
ADD COLUMN     "tahunAnggaran" INTEGER NOT NULL;

-- CreateTable
CREATE TABLE "KomponenKegiatan" (
    "id" TEXT NOT NULL,
    "kegiatanId" TEXT NOT NULL,
    "jenisPekerjaan" VARCHAR(200) NOT NULL,
    "uraian" TEXT,
    "hargaSatuan" DECIMAL(15,2) NOT NULL,
    "satuan" VARCHAR(50) NOT NULL,
    "urutan" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "KomponenKegiatan_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "KomponenKegiatan_kegiatanId_idx" ON "KomponenKegiatan"("kegiatanId");

-- CreateIndex
CREATE INDEX "Kegiatan_tahunAnggaran_idx" ON "Kegiatan"("tahunAnggaran");

-- AddForeignKey
ALTER TABLE "KomponenKegiatan" ADD CONSTRAINT "KomponenKegiatan_kegiatanId_fkey" FOREIGN KEY ("kegiatanId") REFERENCES "Kegiatan"("id") ON DELETE CASCADE ON UPDATE CASCADE;
