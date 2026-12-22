DROP INDEX IF EXISTS "BeritaAcara_tahun_nomorUrut_key";
CREATE UNIQUE INDEX IF NOT EXISTS "BeritaAcara_jenis_tahun_nomorUrut_key" ON "BeritaAcara"("jenis", "tahun", "nomorUrut");
