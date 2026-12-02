/*
  Warnings:

  - You are about to drop the column `pesertaId` on the `SuratPernyataan` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[nomorSurat]` on the table `SuratPernyataan` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `nomorSurat` to the `SuratPernyataan` table without a default value. This is not possible if the table is not empty.
  - Added the required column `pegawaiId` to the `SuratPernyataan` table without a default value. This is not possible if the table is not empty.
  - Added the required column `tanggalPelaksanaan` to the `SuratPernyataan` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "SuratPernyataan" DROP CONSTRAINT "SuratPernyataan_pesertaId_fkey";

-- DropIndex
DROP INDEX "SuratPernyataan_pesertaId_key";

-- AlterTable
ALTER TABLE "SuratPernyataan" DROP COLUMN "pesertaId",
ADD COLUMN     "nomorSurat" VARCHAR(100) NOT NULL,
ADD COLUMN     "pegawaiId" TEXT NOT NULL,
ADD COLUMN     "tanggalPelaksanaan" DATE NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "SuratPernyataan_nomorSurat_key" ON "SuratPernyataan"("nomorSurat");

-- CreateIndex
CREATE INDEX "SuratPernyataan_pegawaiId_idx" ON "SuratPernyataan"("pegawaiId");

-- CreateIndex
CREATE INDEX "SuratPernyataan_tanggalPelaksanaan_idx" ON "SuratPernyataan"("tanggalPelaksanaan");

-- AddForeignKey
ALTER TABLE "SuratPernyataan" ADD CONSTRAINT "SuratPernyataan_pegawaiId_fkey" FOREIGN KEY ("pegawaiId") REFERENCES "Pegawai"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
