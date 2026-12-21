-- CreateEnum
CREATE TYPE "JenisSuratUndangan" AS ENUM ('INTERNAL', 'EKSTERNAL');

-- CreateEnum
CREATE TYPE "StatusSuratUndangan" AS ENUM ('DRAFT', 'DIARSIPKAN');

-- CreateTable
CREATE TABLE "SuratUndangan" (
    "id" TEXT NOT NULL,
    "jenis" "JenisSuratUndangan" NOT NULL,
    "nomorUrut" INTEGER NOT NULL,
    "tahun" INTEGER NOT NULL,
    "nomorSurat" VARCHAR(100) NOT NULL,
    "kodeKlasifikasi" VARCHAR(50) NOT NULL,
    "isSisip" BOOLEAN NOT NULL DEFAULT false,
    "tanggalSurat" DATE NOT NULL,
    "sifat" VARCHAR(5) NOT NULL,
    "jumlahLampiran" VARCHAR(50),
    "kepada" VARCHAR(255) NOT NULL,
    "tujuan" TEXT NOT NULL,
    "catatan" TEXT,
    "useEsign" BOOLEAN NOT NULL DEFAULT false,
    "namaAcara" VARCHAR(255) NOT NULL,
    "tanggalAcara" DATE NOT NULL,
    "waktu" VARCHAR(20) NOT NULL,
    "tempat" VARCHAR(255) NOT NULL,
    "acara" TEXT NOT NULL,
    "penandatanganId" TEXT NOT NULL,
    "namaPenandatangan" VARCHAR(150) NOT NULL,
    "nipPenandatangan" VARCHAR(30) NOT NULL,
    "jabatanPenandatangan" VARCHAR(150) NOT NULL,
    "status" "StatusSuratUndangan" NOT NULL DEFAULT 'DRAFT',
    "arsipUrl" TEXT,
    "arsipPathname" VARCHAR(255),
    "arsipNamaFile" VARCHAR(255),
    "arsipTipeFile" VARCHAR(100),
    "arsipUkuran" INTEGER,
    "arsipDiunggahPada" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SuratUndangan_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "SuratUndangan_nomorSurat_key" ON "SuratUndangan"("nomorSurat");

-- CreateIndex
CREATE INDEX "SuratUndangan_penandatanganId_idx" ON "SuratUndangan"("penandatanganId");

-- CreateIndex
CREATE INDEX "SuratUndangan_jenis_idx" ON "SuratUndangan"("jenis");

-- CreateIndex
CREATE INDEX "SuratUndangan_tahun_nomorUrut_idx" ON "SuratUndangan"("tahun", "nomorUrut");

-- CreateIndex
CREATE INDEX "SuratUndangan_tanggalSurat_idx" ON "SuratUndangan"("tanggalSurat");

-- CreateIndex
CREATE INDEX "SuratUndangan_status_idx" ON "SuratUndangan"("status");

-- AddForeignKey
ALTER TABLE "SuratUndangan" ADD CONSTRAINT "SuratUndangan_penandatanganId_fkey" FOREIGN KEY ("penandatanganId") REFERENCES "Pegawai"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
