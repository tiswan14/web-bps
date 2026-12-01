-- CreateEnum
CREATE TYPE "StatusSuratTugas" AS ENUM ('DRAFT', 'DITERBITKAN', 'DIBATALKAN');

-- CreateEnum
CREATE TYPE "JenisPesertaSuratTugas" AS ENUM ('PEGAWAI', 'MITRA');

-- CreateTable
CREATE TABLE "SuratTugas" (
    "id" TEXT NOT NULL,
    "nomorSurat" VARCHAR(100) NOT NULL,
    "tanggalSurat" DATE NOT NULL,
    "menimbang" TEXT NOT NULL,
    "mengingat" TEXT NOT NULL,
    "tujuan" TEXT NOT NULL,
    "tanggalPelaksanaan" DATE NOT NULL,
    "lokasiPelaksanaan" TEXT NOT NULL,
    "namaPenandatangan" VARCHAR(200) NOT NULL,
    "jabatanPenandatangan" VARCHAR(200) NOT NULL,
    "status" "StatusSuratTugas" NOT NULL DEFAULT 'DRAFT',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SuratTugas_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SuratTugasPeserta" (
    "id" TEXT NOT NULL,
    "suratTugasId" TEXT NOT NULL,
    "jenisPeserta" "JenisPesertaSuratTugas" NOT NULL,
    "pegawaiId" TEXT,
    "mitraId" TEXT,
    "nama" VARCHAR(200) NOT NULL,
    "asalKecamatan" VARCHAR(100),
    "jabatan" VARCHAR(200) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SuratTugasPeserta_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "SuratTugas_nomorSurat_key" ON "SuratTugas"("nomorSurat");

-- CreateIndex
CREATE INDEX "SuratTugas_tanggalSurat_idx" ON "SuratTugas"("tanggalSurat");

-- CreateIndex
CREATE INDEX "SuratTugas_tanggalPelaksanaan_idx" ON "SuratTugas"("tanggalPelaksanaan");

-- CreateIndex
CREATE INDEX "SuratTugas_status_idx" ON "SuratTugas"("status");

-- CreateIndex
CREATE INDEX "SuratTugasPeserta_suratTugasId_idx" ON "SuratTugasPeserta"("suratTugasId");

-- CreateIndex
CREATE INDEX "SuratTugasPeserta_pegawaiId_idx" ON "SuratTugasPeserta"("pegawaiId");

-- CreateIndex
CREATE INDEX "SuratTugasPeserta_mitraId_idx" ON "SuratTugasPeserta"("mitraId");

-- AddForeignKey
ALTER TABLE "SuratTugasPeserta" ADD CONSTRAINT "SuratTugasPeserta_suratTugasId_fkey" FOREIGN KEY ("suratTugasId") REFERENCES "SuratTugas"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SuratTugasPeserta" ADD CONSTRAINT "SuratTugasPeserta_pegawaiId_fkey" FOREIGN KEY ("pegawaiId") REFERENCES "Pegawai"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SuratTugasPeserta" ADD CONSTRAINT "SuratTugasPeserta_mitraId_fkey" FOREIGN KEY ("mitraId") REFERENCES "Mitra"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
