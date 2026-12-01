-- CreateEnum
CREATE TYPE "SumberArsip" AS ENUM ('MODUL_SIMARLIN', 'UNGGAH_MANUAL');

-- CreateEnum
CREATE TYPE "MetodeTandaTangan" AS ENUM ('MANUAL', 'ELEKTRONIK', 'TIDAK_DICANTUMKAN');

-- CreateTable
CREATE TABLE "JenisDokumen" (
    "id" TEXT NOT NULL,
    "kode" VARCHAR(50) NOT NULL,
    "nama" VARCHAR(150) NOT NULL,
    "deskripsi" TEXT,
    "aktif" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "JenisDokumen_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ArsipDokumen" (
    "id" TEXT NOT NULL,
    "nomorDokumen" VARCHAR(150),
    "judul" VARCHAR(255) NOT NULL,
    "tanggalDokumen" DATE NOT NULL,
    "tanggalArsip" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "keterangan" TEXT,
    "sumber" "SumberArsip" NOT NULL,
    "metodeTandaTangan" "MetodeTandaTangan" NOT NULL DEFAULT 'TIDAK_DICANTUMKAN',
    "jenisDokumenId" TEXT NOT NULL,
    "suratTugasId" TEXT,
    "googleDriveFileId" TEXT NOT NULL,
    "googleDriveFileName" VARCHAR(255) NOT NULL,
    "googleDriveMimeType" VARCHAR(100) NOT NULL,
    "googleDriveFileSize" BIGINT NOT NULL,
    "googleDriveFolderId" TEXT,
    "createdById" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ArsipDokumen_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "JenisDokumen_kode_key" ON "JenisDokumen"("kode");

-- CreateIndex
CREATE UNIQUE INDEX "JenisDokumen_nama_key" ON "JenisDokumen"("nama");

-- CreateIndex
CREATE INDEX "JenisDokumen_nama_idx" ON "JenisDokumen"("nama");

-- CreateIndex
CREATE INDEX "JenisDokumen_aktif_idx" ON "JenisDokumen"("aktif");

-- CreateIndex
CREATE UNIQUE INDEX "ArsipDokumen_suratTugasId_key" ON "ArsipDokumen"("suratTugasId");

-- CreateIndex
CREATE UNIQUE INDEX "ArsipDokumen_googleDriveFileId_key" ON "ArsipDokumen"("googleDriveFileId");

-- CreateIndex
CREATE INDEX "ArsipDokumen_nomorDokumen_idx" ON "ArsipDokumen"("nomorDokumen");

-- CreateIndex
CREATE INDEX "ArsipDokumen_judul_idx" ON "ArsipDokumen"("judul");

-- CreateIndex
CREATE INDEX "ArsipDokumen_tanggalDokumen_idx" ON "ArsipDokumen"("tanggalDokumen");

-- CreateIndex
CREATE INDEX "ArsipDokumen_tanggalArsip_idx" ON "ArsipDokumen"("tanggalArsip");

-- CreateIndex
CREATE INDEX "ArsipDokumen_jenisDokumenId_idx" ON "ArsipDokumen"("jenisDokumenId");

-- CreateIndex
CREATE INDEX "ArsipDokumen_createdById_idx" ON "ArsipDokumen"("createdById");

-- CreateIndex
CREATE INDEX "ArsipDokumen_sumber_idx" ON "ArsipDokumen"("sumber");

-- AddForeignKey
ALTER TABLE "ArsipDokumen" ADD CONSTRAINT "ArsipDokumen_jenisDokumenId_fkey" FOREIGN KEY ("jenisDokumenId") REFERENCES "JenisDokumen"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ArsipDokumen" ADD CONSTRAINT "ArsipDokumen_suratTugasId_fkey" FOREIGN KEY ("suratTugasId") REFERENCES "SuratTugas"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ArsipDokumen" ADD CONSTRAINT "ArsipDokumen_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
