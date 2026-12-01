-- CreateTable
CREATE TABLE "master_kegiatan" (
    "id" TEXT NOT NULL,
    "role" TEXT NOT NULL,
    "namaKegiatan" TEXT NOT NULL,
    "bebanAnggaran" TEXT NOT NULL,
    "harga" DECIMAL(15,2) NOT NULL,
    "satuan" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "master_kegiatan_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "master_kegiatan_namaKegiatan_idx" ON "master_kegiatan"("namaKegiatan");
