/*
  Warnings:

  - The `menimbang` column on the `SuratTugas` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - The `mengingat` column on the `SuratTugas` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - You are about to drop the `DipaItem` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `Kegiatan` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `KomponenKegiatan` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `PenugasanPetugas` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `PerjalananDinas` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `PerjalananDinasKecamatan` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `master_kegiatan` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "DipaItem" DROP CONSTRAINT "DipaItem_parentId_fkey";

-- DropForeignKey
ALTER TABLE "Kegiatan" DROP CONSTRAINT "Kegiatan_koordinatorId_fkey";

-- DropForeignKey
ALTER TABLE "KomponenKegiatan" DROP CONSTRAINT "KomponenKegiatan_kegiatanId_fkey";

-- DropForeignKey
ALTER TABLE "PenugasanPetugas" DROP CONSTRAINT "PenugasanPetugas_komponenId_fkey";

-- DropForeignKey
ALTER TABLE "PenugasanPetugas" DROP CONSTRAINT "PenugasanPetugas_mitraId_fkey";

-- DropForeignKey
ALTER TABLE "PenugasanPetugas" DROP CONSTRAINT "PenugasanPetugas_pegawaiId_fkey";

-- DropForeignKey
ALTER TABLE "PerjalananDinas" DROP CONSTRAINT "PerjalananDinas_dipaAkunId_fkey";

-- DropForeignKey
ALTER TABLE "PerjalananDinas" DROP CONSTRAINT "PerjalananDinas_pegawaiId_fkey";

-- DropForeignKey
ALTER TABLE "PerjalananDinasKecamatan" DROP CONSTRAINT "PerjalananDinasKecamatan_perjalananDinasId_fkey";

-- AlterTable
ALTER TABLE "SuratTugas" DROP COLUMN "menimbang",
ADD COLUMN     "menimbang" TEXT[] DEFAULT ARRAY[]::TEXT[],
DROP COLUMN "mengingat",
ADD COLUMN     "mengingat" TEXT[] DEFAULT ARRAY[]::TEXT[];

-- DropTable
DROP TABLE "DipaItem";

-- DropTable
DROP TABLE "Kegiatan";

-- DropTable
DROP TABLE "KomponenKegiatan";

-- DropTable
DROP TABLE "PenugasanPetugas";

-- DropTable
DROP TABLE "PerjalananDinas";

-- DropTable
DROP TABLE "PerjalananDinasKecamatan";

-- DropTable
DROP TABLE "master_kegiatan";

-- DropEnum
DROP TYPE "FungsiKegiatan";

-- DropEnum
DROP TYPE "JenisPerjalananDinas";

-- DropEnum
DROP TYPE "LevelDipa";

-- DropEnum
DROP TYPE "StatusKegiatan";

-- DropEnum
DROP TYPE "StatusPerjalananDinas";
