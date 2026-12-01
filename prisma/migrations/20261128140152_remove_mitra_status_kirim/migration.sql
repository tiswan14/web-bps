-- CreateTable
CREATE TABLE "Mitra" (
    "id" TEXT NOT NULL,
    "nik" VARCHAR(16) NOT NULL,
    "nama" VARCHAR(200) NOT NULL,
    "pekerjaan" VARCHAR(100),
    "alamat" TEXT,
    "bank" VARCHAR(50),
    "rekening" VARCHAR(30),
    "kecamatan" VARCHAR(100) NOT NULL,
    "noHp" VARCHAR(20),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Mitra_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Mitra_nik_key" ON "Mitra"("nik");

-- CreateIndex
CREATE INDEX "Mitra_kecamatan_idx" ON "Mitra"("kecamatan");
