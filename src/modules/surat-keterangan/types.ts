export type JenisSuratKeterangan = 'SESEORANG' | 'PERISTIWA'

export interface OrangDiterangkan {
  id: string
  nama: string
  nip: string
  pangkatGolongan: string
  jabatan: string
}

export interface SuratKeterangan {
  id: string
  nomorSurat: string
  jenis: JenisSuratKeterangan
  pejabatNama: string
  pejabatNip: string
  pejabatJabatan: string
  daftarOrang: OrangDiterangkan[]
  hariPeristiwa?: string
  tanggalPeristiwa?: string
  isiKeterangan: string
  tempatSurat: string
  tanggalSurat: string
}
