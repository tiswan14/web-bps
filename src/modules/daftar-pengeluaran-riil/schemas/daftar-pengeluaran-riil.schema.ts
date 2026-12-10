import { z } from 'zod'

import { isValidCalendarDate } from '@/lib/date'

const tanggalSchema = (label: string) =>
  z
    .string()
    .min(1, `${label} wajib diisi`)
    .regex(/^\d{4}-\d{2}-\d{2}$/, `Format ${label.toLowerCase()} tidak valid`)
    .refine(isValidCalendarDate, `${label} tidak valid`)

const teksSchema = (label: string, max: number) =>
  z
    .string()
    .trim()
    .min(1, `${label} wajib diisi`)
    .max(max, `${label} maksimal ${max} karakter`)

export const daftarPengeluaranRiilSchema = z.object({
  pegawaiId: z.string().trim().min(1, 'Pelaksana perjalanan dinas wajib dipilih'),
  ppkId: z.string().trim().min(1, 'PPK wajib dipilih'),
  nomorSpd: teksSchema('Nomor SPD', 100),
  tanggalSpd: tanggalSchema('Tanggal SPD'),
  asal: teksSchema('Asal', 200),
  tujuan: teksSchema('Tujuan', 200),
  jumlah: z
    .number({ message: 'Jumlah wajib diisi dan berupa angka' })
    .int('Jumlah harus bilangan bulat')
    .positive('Jumlah harus lebih dari 0')
    .max(999_999_999, 'Jumlah terlalu besar'),
  tanggalDokumen: tanggalSchema('Tanggal dokumen'),
})

export type DaftarPengeluaranRiilFormValues = z.infer<
  typeof daftarPengeluaranRiilSchema
>

export const daftarPengeluaranRiilQuerySchema = z.object({
  search: z.string().trim().max(100, 'Pencarian maksimal 100 karakter').optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  status: z.enum(['DRAFT', 'DIARSIPKAN']).optional(),
  pegawaiId: z.string().trim().min(1).max(100).optional(),
})
