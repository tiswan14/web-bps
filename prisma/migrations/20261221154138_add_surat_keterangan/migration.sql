DO $$ BEGIN
  CREATE TYPE "JenisSuratKeterangan" AS ENUM ('SESEORANG', 'PERISTIWA');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

-- CreateTable
CREATE TABLE "SuratKeterangan" (
    "id" TEXT NOT NULL,
    "nomorSurat" TEXT NOT NULL,
    "jenis" "JenisSuratKeterangan" NOT NULL,
    "pejabatNama" TEXT NOT NULL,
    "pejabatNip" TEXT NOT NULL,
    "pejabatJabatan" TEXT NOT NULL,
    "hariPeristiwa" TEXT,
    "tanggalPeristiwa" TIMESTAMP(3),
    "isiKeterangan" TEXT NOT NULL,
    "tempatSurat" TEXT NOT NULL,
    "tanggalSurat" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SuratKeterangan_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SuratKeteranganOrang" (
    "id" TEXT NOT NULL,
    "suratKeteranganId" TEXT NOT NULL,
    "nama" TEXT NOT NULL,
    "nip" TEXT NOT NULL,
    "pangkatGolongan" TEXT NOT NULL,
    "jabatan" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SuratKeteranganOrang_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "SuratKeterangan_nomorSurat_key" ON "SuratKeterangan"("nomorSurat");

-- CreateIndex
CREATE INDEX "SuratKeterangan_nomorSurat_idx" ON "SuratKeterangan"("nomorSurat");

-- CreateIndex
CREATE INDEX "SuratKeteranganOrang_suratKeteranganId_idx" ON "SuratKeteranganOrang"("suratKeteranganId");

-- AddForeignKey
ALTER TABLE "SuratKeteranganOrang" ADD CONSTRAINT "SuratKeteranganOrang_suratKeteranganId_fkey" FOREIGN KEY ("suratKeteranganId") REFERENCES "SuratKeterangan"("id") ON DELETE CASCADE ON UPDATE CASCADE;
