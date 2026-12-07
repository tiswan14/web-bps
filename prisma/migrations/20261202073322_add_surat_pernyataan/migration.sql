-- CreateEnum
CREATE TYPE "JenisPerjalanan" AS ENUM ('DALAM_KOTA', 'LUAR_KOTA');

-- CreateTable
CREATE TABLE "SuratPernyataan" (
    "id" TEXT NOT NULL,
    "pesertaId" TEXT NOT NULL,
    "jenisPerjalanan" "JenisPerjalanan" NOT NULL,
    "tanggalSurat" DATE NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SuratPernyataan_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "SuratPernyataan_pesertaId_key" ON "SuratPernyataan"("pesertaId");

-- AddForeignKey
ALTER TABLE "SuratPernyataan" ADD CONSTRAINT "SuratPernyataan_pesertaId_fkey" FOREIGN KEY ("pesertaId") REFERENCES "SuratTugasPeserta"("id") ON DELETE CASCADE ON UPDATE CASCADE;
