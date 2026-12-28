-- CreateEnum
CREATE TYPE "JenisNotaDinas" AS ENUM ('NOTA_DINAS', 'MEMORANDUM');

-- CreateEnum
CREATE TYPE "StatusNotaDinas" AS ENUM ('DRAFT', 'DIARSIPKAN');

-- CreateTable
CREATE TABLE "NotaDinas" (
    "id" TEXT NOT NULL,
    "jenis" "JenisNotaDinas" NOT NULL,
    "nomorUrut" INTEGER NOT NULL,
    "tahun" INTEGER NOT NULL,
    "nomorSurat" VARCHAR(100) NOT NULL,
    "kodeKlasifikasi" VARCHAR(50) NOT NULL,
    "tanggalSurat" DATE NOT NULL,
    "kepada" VARCHAR(255) NOT NULL,
    "dari" VARCHAR(255),
    "hal" VARCHAR(255) NOT NULL,
    "alineaPembuka" TEXT NOT NULL,
    "isi" TEXT NOT NULL,
    "alineaPenutup" TEXT NOT NULL,
    "tempatSurat" VARCHAR(100),
    "tembusan" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "penandatanganId" TEXT NOT NULL,
    "namaPenandatangan" VARCHAR(200) NOT NULL,
    "jabatanPenandatangan" VARCHAR(200) NOT NULL,
    "status" "StatusNotaDinas" NOT NULL DEFAULT 'DRAFT',
    "arsipUrl" TEXT,
    "arsipPathname" VARCHAR(255),
    "arsipNamaFile" VARCHAR(255),
    "arsipTipeFile" VARCHAR(100),
    "arsipUkuran" INTEGER,
    "arsipDiunggahPada" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "NotaDinas_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "NotaDinas_nomorSurat_key" ON "NotaDinas"("nomorSurat");

-- CreateIndex
CREATE INDEX "NotaDinas_penandatanganId_idx" ON "NotaDinas"("penandatanganId");

-- CreateIndex
CREATE INDEX "NotaDinas_jenis_idx" ON "NotaDinas"("jenis");

-- CreateIndex
CREATE INDEX "NotaDinas_tanggalSurat_idx" ON "NotaDinas"("tanggalSurat");

-- CreateIndex
CREATE INDEX "NotaDinas_status_idx" ON "NotaDinas"("status");

-- CreateIndex
CREATE UNIQUE INDEX "NotaDinas_tahun_nomorUrut_key" ON "NotaDinas"("tahun", "nomorUrut");

-- AddForeignKey
ALTER TABLE "NotaDinas" ADD CONSTRAINT "NotaDinas_penandatanganId_fkey" FOREIGN KEY ("penandatanganId") REFERENCES "Pegawai"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

