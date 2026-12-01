-- CreateEnum
CREATE TYPE "FungsiKegiatan" AS ENUM ('SOSIAL', 'NERACA', 'PRODUKSI', 'DISTRIBUSI', 'IPDS');

-- CreateEnum
CREATE TYPE "StatusKegiatan" AS ENUM ('DRAFT', 'AKTIF', 'SELESAI', 'DIBATALKAN');

-- CreateTable
CREATE TABLE "Kegiatan" (
    "id" TEXT NOT NULL,
    "fungsi" "FungsiKegiatan" NOT NULL,
    "periodeBulan" INTEGER NOT NULL,
    "periodeTahun" INTEGER NOT NULL,
    "jenisPekerjaan" TEXT NOT NULL,
    "nama" TEXT NOT NULL,
    "mulai" DATE NOT NULL,
    "akhir" DATE NOT NULL,
    "hargaSatuan" DECIMAL(15,2) NOT NULL,
    "satuan" TEXT NOT NULL,
    "komponenPok" TEXT NOT NULL,
    "bebanAnggaran" TEXT NOT NULL,
    "koordinatorId" TEXT NOT NULL,
    "status" "StatusKegiatan" NOT NULL DEFAULT 'DRAFT',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Kegiatan_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Kegiatan_fungsi_idx" ON "Kegiatan"("fungsi");

-- CreateIndex
CREATE INDEX "Kegiatan_periodeTahun_periodeBulan_idx" ON "Kegiatan"("periodeTahun", "periodeBulan");

-- CreateIndex
CREATE INDEX "Kegiatan_jenisPekerjaan_idx" ON "Kegiatan"("jenisPekerjaan");

-- CreateIndex
CREATE INDEX "Kegiatan_koordinatorId_idx" ON "Kegiatan"("koordinatorId");

-- CreateIndex
CREATE INDEX "Kegiatan_status_idx" ON "Kegiatan"("status");

-- CreateIndex
CREATE INDEX "Kegiatan_nama_idx" ON "Kegiatan"("nama");

-- AddForeignKey
ALTER TABLE "Kegiatan" ADD CONSTRAINT "Kegiatan_koordinatorId_fkey" FOREIGN KEY ("koordinatorId") REFERENCES "Pegawai"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
