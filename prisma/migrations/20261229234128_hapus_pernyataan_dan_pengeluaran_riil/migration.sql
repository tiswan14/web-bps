-- DropForeignKey
ALTER TABLE "DaftarPengeluaranRiil" DROP CONSTRAINT "DaftarPengeluaranRiil_pegawaiId_fkey";

-- DropForeignKey
ALTER TABLE "DaftarPengeluaranRiil" DROP CONSTRAINT "DaftarPengeluaranRiil_ppkId_fkey";

-- DropForeignKey
ALTER TABLE "DaftarPengeluaranRiilArsip" DROP CONSTRAINT "DaftarPengeluaranRiilArsip_daftarPengeluaranRiilId_fkey";

-- DropForeignKey
ALTER TABLE "SuratPernyataan" DROP CONSTRAINT "SuratPernyataan_pegawaiId_fkey";

-- DropForeignKey
ALTER TABLE "SuratPernyataanArsip" DROP CONSTRAINT "SuratPernyataanArsip_suratPernyataanId_fkey";

-- DropTable
DROP TABLE "DaftarPengeluaranRiil";

-- DropTable
DROP TABLE "DaftarPengeluaranRiilArsip";

-- DropTable
DROP TABLE "SuratPernyataan";

-- DropTable
DROP TABLE "SuratPernyataanArsip";

-- DropEnum
DROP TYPE "JenisPerjalanan";

-- DropEnum
DROP TYPE "StatusDaftarPengeluaranRiil";

-- DropEnum
DROP TYPE "StatusSuratPernyataan";
