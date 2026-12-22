-- CreateTable
CREATE TABLE "SuratPengantar" (
    "id" TEXT NOT NULL,
    "nomorSurat" TEXT NOT NULL,
    "tempatSurat" TEXT NOT NULL,
    "tanggalSurat" TIMESTAMP(3) NOT NULL,
    "tujuan" TEXT NOT NULL,
    "pengirimNama" TEXT NOT NULL,
    "pengirimNip" TEXT NOT NULL,
    "pengirimJabatan" TEXT NOT NULL,
    "penerimaJabatan" TEXT NOT NULL,
    "penerimaNama" TEXT NOT NULL,
    "penerimaNip" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SuratPengantar_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SuratPengantarItem" (
    "id" TEXT NOT NULL,
    "suratPengantarId" TEXT NOT NULL,
    "naskah" TEXT NOT NULL,
    "banyaknya" TEXT NOT NULL,
    "keterangan" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SuratPengantarItem_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "SuratPengantar_nomorSurat_key" ON "SuratPengantar"("nomorSurat");

-- CreateIndex
CREATE INDEX "SuratPengantar_nomorSurat_idx" ON "SuratPengantar"("nomorSurat");

-- CreateIndex
CREATE INDEX "SuratPengantarItem_suratPengantarId_idx" ON "SuratPengantarItem"("suratPengantarId");

-- AddForeignKey
ALTER TABLE "SuratPengantarItem" ADD CONSTRAINT "SuratPengantarItem_suratPengantarId_fkey" FOREIGN KEY ("suratPengantarId") REFERENCES "SuratPengantar"("id") ON DELETE CASCADE ON UPDATE CASCADE;
