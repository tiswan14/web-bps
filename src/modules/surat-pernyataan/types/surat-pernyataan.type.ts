
import type { SuratPernyataanFormValues } from '../schemas/surat-pernyataan.schema'

export type SuratPernyataanFormInput = SuratPernyataanFormValues

export type JenisPerjalanan = SuratPernyataanFormValues['jenisPerjalanan']

export type SuratPernyataanArsip = {
  id: string
  namaFile: string
  mimeType: string
  ukuran: number | string
  uploadedAt: string
}

export type SuratPernyataanListItem = {
  id: string
  pegawaiId: string
  nama: string
  nip: string
  nomorSurat: string
  tanggalPelaksanaan: Date | string
  jenisPerjalanan: JenisPerjalanan
  tanggalSurat: Date | string
  keterangan?: string | null
  fileArsip?: SuratPernyataanArsip | null
}
