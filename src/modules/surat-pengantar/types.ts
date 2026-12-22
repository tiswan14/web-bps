export interface SuratPengantarItem {
  id: string
  naskah: string
  banyaknya: string
  keterangan: string
}

export interface SuratPengantar {
  id: string
  nomorSurat: string
  tempatSurat: string
  tanggalSurat: string
  tujuan: string
  items: SuratPengantarItem[]
  // Pengirim (dari data Pegawai)
  pengirimNama: string
  pengirimNip: string
  pengirimJabatan: string
  // Penerima (manual instansi lain)
  penerimaJabatan: string
  penerimaNama: string
  penerimaNip?: string
}
