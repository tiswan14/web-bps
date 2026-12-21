export type JenisSurat = 'MASUK' | 'KELUAR'
export type SifatSurat = 'BIASA' | 'PENTING'
export type SuratArsipFilter = 'all' | 'ada' | 'belum'
export type SuratDisposisiTab = 'masuk' | 'keluar' | 'disposisi'

export type SuratArsipDto = {
  id: string
  namaFile: string
  mimeType: string
  ukuran: number
  uploadedAt: string
}

export type PencatatDto = {
  id: string
  nama: string
}

export type PegawaiRingkas = {
  id: string
  nama: string
  jabatan: string | null
}

export type SuratListItem = {
  id: string
  jenis: JenisSurat
  nomor: string
  tanggal: string
  asalTujuan: string
  perihal: string
  sifat: SifatSurat
  pengantaran: string | null
  status: string | null
  pencatat: PencatatDto
  fileArsip: SuratArsipDto | null
  jumlahDisposisi: number
  createdAt: string
  updatedAt: string
}

export type DisposisiInlineItem = {
  id: string
  suratId: string
  kepadaPegawaiId: string
  instruksi: string
  tanggal: string
  kepada: PegawaiRingkas
  pencatat: PencatatDto
  createdAt: string
  updatedAt: string
}

export type SuratDetail = SuratListItem & {
  disposisi: DisposisiInlineItem[]
}

export type SuratPagination = {
  page: number
  limit: number
  total: number
  totalPages: number
}

export type SuratSummary = {
  masuk: number
  keluar: number
  penting: number
  belumArsip: number
  totalDisposisi: number
}

export type SuratListResult = {
  items: SuratListItem[]
  pagination: SuratPagination
  summary: SuratSummary
}

export type SuratListParams = {
  page: number
  limit: number
  search?: string
  jenis?: JenisSurat
  sifat?: SifatSurat
  tahun?: number
  arsip?: SuratArsipFilter
}

export type DisposisiListItem = {
  id: string
  suratId: string
  kepadaPegawaiId: string
  instruksi: string
  tanggal: string
  surat: {
    id: string
    jenis: JenisSurat
    nomor: string
    tanggal: string
    asalTujuan: string
    perihal: string
    sifat: SifatSurat
    fileArsip: Pick<SuratArsipDto, 'id' | 'namaFile' | 'mimeType'> | null
  }
  kepada: PegawaiRingkas
  pencatat: PencatatDto
  createdAt: string
  updatedAt: string
}

export type DisposisiListResult = {
  items: DisposisiListItem[]
  pagination: SuratPagination
}

export type DisposisiListParams = {
  page: number
  limit: number
  search?: string
  suratId?: string
  kepadaPegawaiId?: string
  tahun?: number
}
