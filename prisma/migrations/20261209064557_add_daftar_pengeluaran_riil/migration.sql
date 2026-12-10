/*
  Warnings:

  - You are about to drop the `ArsipDokumen` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `GoogleDriveConfig` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `JenisDokumen` table. If the table is not empty, all the data it contains will be lost.

*/
-- CreateEnum
CREATE TYPE "StatusDaftarPengeluaranRiil" AS ENUM ('DRAFT', 'DIARSIPKAN');

-- DropForeignKey
ALTER TABLE "ArsipDokumen" DROP CONSTRAINT "ArsipDokumen_createdById_fkey";

-- DropForeignKey
ALTER TABLE "ArsipDokumen" DROP CONSTRAINT "ArsipDokumen_jenisDokumenId_fkey";

-- DropTable
DROP TABLE "ArsipDokumen";

-- DropTable
DROP TABLE "GoogleDriveConfig";

-- DropTable
DROP TABLE "JenisDokumen";

-- DropEnum
DROP TYPE "MetodeTandaTangan";

-- DropEnum
DROP TYPE "SumberArsip";

-- CreateTable
CREATE TABLE "DaftarPengeluaranRiil" (
    "id" TEXT NOT NULL,
    "pegawaiId" TEXT NOT NULL,
    "namaPelaksana" VARCHAR(200) NOT NULL,
    "nipPelaksana" VARCHAR(30) NOT NULL,
    "ppkId" TEXT NOT NULL,
    "namaPpk" VARCHAR(200) NOT NULL,
    "nipPpk" VARCHAR(30) NOT NULL,
    "nomorSpd" VARCHAR(100) NOT NULL,
    "tanggalSpd" DATE NOT NULL,
    "asal" VARCHAR(200) NOT NULL,
    "tujuan" VARCHAR(200) NOT NULL,
    "jumlah" INTEGER NOT NULL,
    "dasarTarif" TEXT NOT NULL DEFAULT 'SK Rate Transport Lokal TA 2026 Nomor 848 Tahun 2025 tanggal 7 Oktober 2025',
    "tanggalDokumen" DATE NOT NULL,
    "status" "StatusDaftarPengeluaranRiil" NOT NULL DEFAULT 'DRAFT',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "DaftarPengeluaranRiil_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DaftarPengeluaranRiilArsip" (
    "id" TEXT NOT NULL,
    "daftarPengeluaranRiilId" TEXT NOT NULL,
    "pathname" TEXT NOT NULL,
    "namaFile" VARCHAR(255) NOT NULL,
    "mimeType" VARCHAR(100) NOT NULL,
    "ukuran" BIGINT NOT NULL,
    "uploadedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "DaftarPengeluaranRiilArsip_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "DaftarPengeluaranRiil_pegawaiId_idx" ON "DaftarPengeluaranRiil"("pegawaiId");

-- CreateIndex
CREATE INDEX "DaftarPengeluaranRiil_ppkId_idx" ON "DaftarPengeluaranRiil"("ppkId");

-- CreateIndex
CREATE INDEX "DaftarPengeluaranRiil_nomorSpd_idx" ON "DaftarPengeluaranRiil"("nomorSpd");

-- CreateIndex
CREATE INDEX "DaftarPengeluaranRiil_tanggalDokumen_idx" ON "DaftarPengeluaranRiil"("tanggalDokumen");

-- CreateIndex
CREATE INDEX "DaftarPengeluaranRiil_status_idx" ON "DaftarPengeluaranRiil"("status");

-- CreateIndex
CREATE UNIQUE INDEX "DaftarPengeluaranRiilArsip_daftarPengeluaranRiilId_key" ON "DaftarPengeluaranRiilArsip"("daftarPengeluaranRiilId");

-- CreateIndex
CREATE UNIQUE INDEX "DaftarPengeluaranRiilArsip_pathname_key" ON "DaftarPengeluaranRiilArsip"("pathname");

-- AddForeignKey
ALTER TABLE "DaftarPengeluaranRiil" ADD CONSTRAINT "DaftarPengeluaranRiil_pegawaiId_fkey" FOREIGN KEY ("pegawaiId") REFERENCES "Pegawai"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DaftarPengeluaranRiil" ADD CONSTRAINT "DaftarPengeluaranRiil_ppkId_fkey" FOREIGN KEY ("ppkId") REFERENCES "Pegawai"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DaftarPengeluaranRiilArsip" ADD CONSTRAINT "DaftarPengeluaranRiilArsip_daftarPengeluaranRiilId_fkey" FOREIGN KEY ("daftarPengeluaranRiilId") REFERENCES "DaftarPengeluaranRiil"("id") ON DELETE CASCADE ON UPDATE CASCADE;
