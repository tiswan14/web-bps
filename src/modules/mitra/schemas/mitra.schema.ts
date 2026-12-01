import { z } from 'zod'

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max, `Maksimal ${max} karakter`)
    .transform((value) => value || null)

export const mitraSchema = z.object({
  nik: z
    .string()
    .trim()
    .regex(/^\d{16}$/, 'NIK harus 16 digit angka'),

  nama: z
    .string()
    .trim()
    .min(1, 'Nama wajib diisi')
    .max(200, 'Maksimal 200 karakter'),

  pekerjaan: optionalText(100),

  alamat: optionalText(500),

  bank: optionalText(50),

  rekening: z
    .string()
    .trim()
    .regex(/^\d*$/, 'Rekening hanya boleh berisi angka')
    .max(30, 'Maksimal 30 digit')
    .transform((value) => value || null),

  kecamatan: z
    .string()
    .trim()
    .min(1, 'Kecamatan wajib diisi')
    .max(100, 'Maksimal 100 karakter'),

  noHp: z
    .string()
    .trim()
    .regex(
      /^(08\d{7,13})?$/,
      'No. HP harus diawali 08 dan hanya angka',
    )
    .transform((value) => value || null),
})

export type MitraInput = z.infer<typeof mitraSchema>
