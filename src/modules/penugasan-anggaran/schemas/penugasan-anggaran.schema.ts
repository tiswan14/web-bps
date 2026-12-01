import { z } from 'zod'

export const pengelolaAnggaranSchema = z.object({
  kode: z
    .string()
    .trim()
    .min(1, 'Kode pengelola wajib diisi')
    .max(50, 'Kode maksimal 50 karakter'),

  nama: z
    .string()
    .trim()
    .min(1, 'Nama pengelola wajib diisi')
    .max(200, 'Nama maksimal 200 karakter'),
})

export const updatePengelolaAnggaranSchema = pengelolaAnggaranSchema
  .partial()
  .refine(
    (data) => Object.keys(data).length > 0,
    'Minimal satu data harus diperbarui',
  )

export type PengelolaAnggaranInput = z.infer<
  typeof pengelolaAnggaranSchema
>

export type UpdatePengelolaAnggaranInput = z.infer<
  typeof updatePengelolaAnggaranSchema
>
