-- AlterTable
ALTER TABLE "Pegawai" ADD COLUMN     "pengelolaAnggaranId" TEXT,
ALTER COLUMN "userId" DROP NOT NULL;

-- CreateTable
CREATE TABLE "PengelolaAnggaran" (
    "id" TEXT NOT NULL,
    "kode" TEXT NOT NULL,
    "nama" TEXT NOT NULL,
    "deskripsi" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PengelolaAnggaran_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "PengelolaAnggaran_kode_key" ON "PengelolaAnggaran"("kode");

-- CreateIndex
CREATE INDEX "PengelolaAnggaran_nama_idx" ON "PengelolaAnggaran"("nama");

-- AddForeignKey
ALTER TABLE "Pegawai" ADD CONSTRAINT "Pegawai_pengelolaAnggaranId_fkey" FOREIGN KEY ("pengelolaAnggaranId") REFERENCES "PengelolaAnggaran"("id") ON DELETE SET NULL ON UPDATE CASCADE;
