import { z } from 'zod'

export const jenisSuratSchema = z.enum(['MASUK', 'KELUAR'])
export const sifatSuratSchema = z.enum(['BIASA', 'PENTING'])

function isValidIsoDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const date = new Date(`${value}T00:00:00.000Z`)
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
}

const isoDateSchema = z.string().trim().refine(isValidIsoDate, 'Format tanggal harus YYYY-MM-DD yang valid.')

const suratBaseSchema = z.object({
  jenis: jenisSuratSchema,
  nomor: z.string().trim().min(1, 'Nomor surat wajib diisi.').max(150, 'Nomor surat maksimal 150 karakter.'),
  tanggal: isoDateSchema,
  asalTujuan: z.string().trim().min(1, 'Asal / tujuan wajib diisi.').max(255, 'Asal / tujuan maksimal 255 karakter.'),
  perihal: z.string().trim().min(1, 'Perihal wajib diisi.'),
  sifat: sifatSuratSchema,
  pengantaran: z.string().trim().max(100, 'Pengantaran maksimal 100 karakter.').nullable().optional(),
  status: z.string().trim().max(50, 'Status maksimal 50 karakter.').nullable().optional(),
})

export const createSuratSchema = suratBaseSchema.extend({ sifat: sifatSuratSchema.default('BIASA') })
export const updateSuratSchema = suratBaseSchema.partial().refine((d) => Object.keys(d).length > 0, 'Minimal satu perubahan wajib diisi.')

export const suratQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  search: z.string().trim().max(150).optional(),
  jenis: jenisSuratSchema.optional(),
  sifat: sifatSuratSchema.optional(),
  tahun: z.coerce.number().int().min(2000).max(2100).optional(),
  arsip: z.enum(['all', 'ada', 'belum']).optional(),
})

export const createDisposisiSchema = z.object({
  suratId: z.string().trim().min(1, 'Surat wajib dipilih.'),
  kepadaPegawaiId: z.string().trim().min(1, 'Pegawai tujuan wajib dipilih.'),
  instruksi: z.string().trim().min(1, 'Instruksi disposisi wajib diisi.'),
  tanggal: isoDateSchema,
})
export const updateDisposisiSchema = createDisposisiSchema.partial().refine((d) => Object.keys(d).length > 0, 'Minimal satu perubahan wajib diisi.')

export const disposisiQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  search: z.string().trim().max(150).optional(),
  suratId: z.string().trim().min(1).optional(),
  kepadaPegawaiId: z.string().trim().min(1).optional(),
  tahun: z.coerce.number().int().min(2000).max(2100).optional(),
})

export type CreateSuratInput = z.output<typeof createSuratSchema>
export type UpdateSuratInput = z.output<typeof updateSuratSchema>
export type SuratQuery = z.output<typeof suratQuerySchema>
export type CreateDisposisiInput = z.output<typeof createDisposisiSchema>
export type UpdateDisposisiInput = z.output<typeof updateDisposisiSchema>
export type DisposisiQuery = z.output<typeof disposisiQuerySchema>
