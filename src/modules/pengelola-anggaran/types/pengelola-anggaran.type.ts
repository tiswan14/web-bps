export type PegawaiRingkas = {
  id: string
  nama: string
  nipBaru: string | null
  jabatan: string | null
}

export type PengelolaAnggaran = {
  id: string
  kode: string
  nama: string
  pegawai: PegawaiRingkas[]
}

export type PegawaiPenugasan = {
  id: string
  nama: string
  nipBaru: string
  jabatan: string
}

export type PengelolaAnggaranItem = {
  id: string
  kode: string
  nama: string
  pegawai: PegawaiPenugasan[]
}
