import type { DaftarPengeluaranRiilFormValues } from '../schemas/daftar-pengeluaran-riil.schema'

export type DaftarPengeluaranRiilFormInput = DaftarPengeluaranRiilFormValues

export type StatusDaftarPengeluaranRiil = 'DRAFT' | 'DIARSIPKAN'

export type DaftarPengeluaranRiilFilters = {
  status?: StatusDaftarPengeluaranRiil
  pegawaiId?: string
}

export type DaftarPengeluaranRiilListParams = {
  search?: string
  page: number
  limit: number
} & DaftarPengeluaranRiilFilters

export type DaftarPengeluaranRiilArsip = {
  id: string
  namaFile: string
  mimeType: string
  ukuran: number
  uploadedAt: string
}

export type DaftarPengeluaranRiilListItem = {
  id: string
  pegawaiId: string
  namaPelaksana: string
  nipPelaksana: string
  ppkId: string
  namaPpk: string
  nipPpk: string
  nomorSpd: string
  tanggalSpd: string
  asal: string
  tujuan: string
  jumlah: number
  dasarTarif: string
  tanggalDokumen: string
  status: StatusDaftarPengeluaranRiil
  createdAt: string
  updatedAt: string
  fileArsip: DaftarPengeluaranRiilArsip | null
}

export type Pagination = {
  page: number
  limit: number
  total: number
  totalPages: number
}

export type DaftarPengeluaranRiilListResult = {
  data: DaftarPengeluaranRiilListItem[]
  pagination: Pagination
}

export type PpkOption = {
  id: string
  nama: string
  nipBaru: string
}

export type PegawaiOption = {
  id: string
  nama: string
  nipBaru: string
}
