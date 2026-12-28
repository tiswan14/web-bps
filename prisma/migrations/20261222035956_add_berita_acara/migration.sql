-- CreateEnum
CREATE TYPE "JenisBeritaAcara" AS ENUM ('PERSEDIAAN', 'BMN');

-- CreateEnum
CREATE TYPE "StatusBeritaAcara" AS ENUM ('DRAFT', 'DIARSIPKAN');

-- CreateTable
CREATE TABLE "BeritaAcara" (
    "id" TEXT NOT NULL,
    "jenis" "JenisBeritaAcara" NOT NULL,
    "nomorUrut" INTEGER NOT NULL,
    "tahun" INTEGER NOT NULL,
    "nomorSurat" VARCHAR(100) NOT NULL,
    "tanggalSurat" DATE NOT NULL,
    "lokasi" VARCHAR(255) NOT NULL,
    "tempatSurat" VARCHAR(100) NOT NULL,
    "pertamaId" TEXT NOT NULL,
    "namaPertama" VARCHAR(200) NOT NULL,
    "nipPertama" VARCHAR(30) NOT NULL,
    "jabatanPertama" VARCHAR(200) NOT NULL,
    "keduaId" TEXT NOT NULL,
    "namaKedua" VARCHAR(200) NOT NULL,
    "nipKedua" VARCHAR(30) NOT NULL,
    "jabatanKedua" VARCHAR(200) NOT NULL,
    "barang" JSONB NOT NULL,
    "status" "StatusBeritaAcara" NOT NULL DEFAULT 'DRAFT',
    "arsipUrl" TEXT,
    "arsipPathname" VARCHAR(255),
    "arsipNamaFile" VARCHAR(255),
    "arsipTipeFile" VARCHAR(100),
    "arsipUkuran" INTEGER,
    "arsipDiunggahPada" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "BeritaAcara_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "BeritaAcara_nomorSurat_key" ON "BeritaAcara"("nomorSurat");

-- CreateIndex
CREATE INDEX "BeritaAcara_jenis_idx" ON "BeritaAcara"("jenis");

-- CreateIndex
CREATE INDEX "BeritaAcara_status_idx" ON "BeritaAcara"("status");

-- CreateIndex
CREATE UNIQUE INDEX "BeritaAcara_tahun_nomorUrut_key" ON "BeritaAcara"("tahun", "nomorUrut");

-- AddForeignKey
ALTER TABLE "BeritaAcara" ADD CONSTRAINT "BeritaAcara_pertamaId_fkey" FOREIGN KEY ("pertamaId") REFERENCES "Pegawai"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BeritaAcara" ADD CONSTRAINT "BeritaAcara_keduaId_fkey" FOREIGN KEY ("keduaId") REFERENCES "Pegawai"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
