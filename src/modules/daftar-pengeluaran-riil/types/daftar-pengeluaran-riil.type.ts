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

export type PpkOption = {
  id: string
  nama: string
  nipBaru: string
}
