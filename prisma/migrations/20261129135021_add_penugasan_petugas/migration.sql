-- CreateTable
CREATE TABLE "PenugasanPetugas" (
    "id" TEXT NOT NULL,
    "komponenId" TEXT NOT NULL,
    "pegawaiId" TEXT,
    "mitraId" TEXT,
    "volumeTarget" DECIMAL(15,2) NOT NULL DEFAULT 0,
    "volumeRealisasi" DECIMAL(15,2) NOT NULL DEFAULT 0,
    "tarifSatuan" DECIMAL(15,2) NOT NULL,
    "satuan" VARCHAR(50) NOT NULL,
    "catatan" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PenugasanPetugas_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "PenugasanPetugas_komponenId_idx" ON "PenugasanPetugas"("komponenId");

-- CreateIndex
CREATE INDEX "PenugasanPetugas_pegawaiId_idx" ON "PenugasanPetugas"("pegawaiId");

-- CreateIndex
CREATE INDEX "PenugasanPetugas_mitraId_idx" ON "PenugasanPetugas"("mitraId");

-- AddForeignKey
ALTER TABLE "PenugasanPetugas" ADD CONSTRAINT "PenugasanPetugas_komponenId_fkey" FOREIGN KEY ("komponenId") REFERENCES "KomponenKegiatan"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PenugasanPetugas" ADD CONSTRAINT "PenugasanPetugas_pegawaiId_fkey" FOREIGN KEY ("pegawaiId") REFERENCES "Pegawai"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PenugasanPetugas" ADD CONSTRAINT "PenugasanPetugas_mitraId_fkey" FOREIGN KEY ("mitraId") REFERENCES "Mitra"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
