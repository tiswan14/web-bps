-- CreateEnum
CREATE TYPE "JenisPerjalananDinas" AS ENUM ('DALAM_KOTA', 'LUAR_KOTA');

-- CreateEnum
CREATE TYPE "LevelDipa" AS ENUM ('PROGRAM', 'KEGIATAN', 'KRO', 'RO', 'KOMPONEN', 'AKUN');

-- CreateEnum
CREATE TYPE "StatusPerjalananDinas" AS ENUM ('DRAFT', 'DIAJUKAN', 'DISETUJUI', 'DITOLAK', 'DIBATALKAN');

-- CreateTable
CREATE TABLE "DipaItem" (
    "id" TEXT NOT NULL,
    "tahunAnggaran" INTEGER NOT NULL,
    "level" "LevelDipa" NOT NULL,
    "kode" TEXT NOT NULL,
    "nama" TEXT NOT NULL,
    "parentId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "DipaItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PerjalananDinas" (
    "id" TEXT NOT NULL,
    "jenis" "JenisPerjalananDinas" NOT NULL,
    "nomorSuratTugas" TEXT NOT NULL,
    "tanggalSuratTugas" DATE NOT NULL,
    "pegawaiId" TEXT NOT NULL,
    "tujuan" TEXT NOT NULL,
    "dipaAkunId" TEXT NOT NULL,
    "tanggalPengajuan" DATE NOT NULL,
    "status" "StatusPerjalananDinas" NOT NULL DEFAULT 'DRAFT',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PerjalananDinas_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PerjalananDinasKecamatan" (
    "id" TEXT NOT NULL,
    "perjalananDinasId" TEXT NOT NULL,
    "kecamatan" VARCHAR(100) NOT NULL,
    "keterangan" TEXT,
    "urutan" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PerjalananDinasKecamatan_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "DipaItem_parentId_idx" ON "DipaItem"("parentId");

-- CreateIndex
CREATE INDEX "DipaItem_tahunAnggaran_level_idx" ON "DipaItem"("tahunAnggaran", "level");

-- CreateIndex
CREATE INDEX "DipaItem_nama_idx" ON "DipaItem"("nama");

-- CreateIndex
CREATE UNIQUE INDEX "DipaItem_tahunAnggaran_level_kode_key" ON "DipaItem"("tahunAnggaran", "level", "kode");

-- CreateIndex
CREATE INDEX "PerjalananDinas_pegawaiId_idx" ON "PerjalananDinas"("pegawaiId");

-- CreateIndex
CREATE INDEX "PerjalananDinas_dipaAkunId_idx" ON "PerjalananDinas"("dipaAkunId");

-- CreateIndex
CREATE INDEX "PerjalananDinas_tanggalPengajuan_idx" ON "PerjalananDinas"("tanggalPengajuan");

-- CreateIndex
CREATE INDEX "PerjalananDinas_status_idx" ON "PerjalananDinas"("status");

-- CreateIndex
CREATE INDEX "PerjalananDinasKecamatan_perjalananDinasId_idx" ON "PerjalananDinasKecamatan"("perjalananDinasId");

-- CreateIndex
CREATE INDEX "PerjalananDinasKecamatan_kecamatan_idx" ON "PerjalananDinasKecamatan"("kecamatan");

-- AddForeignKey
ALTER TABLE "DipaItem" ADD CONSTRAINT "DipaItem_parentId_fkey" FOREIGN KEY ("parentId") REFERENCES "DipaItem"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PerjalananDinas" ADD CONSTRAINT "PerjalananDinas_pegawaiId_fkey" FOREIGN KEY ("pegawaiId") REFERENCES "Pegawai"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PerjalananDinas" ADD CONSTRAINT "PerjalananDinas_dipaAkunId_fkey" FOREIGN KEY ("dipaAkunId") REFERENCES "DipaItem"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PerjalananDinasKecamatan" ADD CONSTRAINT "PerjalananDinasKecamatan_perjalananDinasId_fkey" FOREIGN KEY ("perjalananDinasId") REFERENCES "PerjalananDinas"("id") ON DELETE CASCADE ON UPDATE CASCADE;
