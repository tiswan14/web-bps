
import { z } from 'zod'

function isValidCalendarDate(value: string) {
  const [year, month, day] = value.split('-').map(Number)
  const date = new Date(Date.UTC(year, month - 1, day))

  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  )
}

const tanggalSchema = (label: string) =>
  z
    .string()
    .min(1, `${label} wajib diisi`)
    .regex(/^\d{4}-\d{2}-\d{2}$/, `Format ${label.toLowerCase()} tidak valid`)
    .refine(isValidCalendarDate, `${label} tidak valid`)

export const suratPernyataanSchema = z.object({
  pegawaiId: z.string().trim().min(1, 'Pegawai wajib dipilih'),
  nomorSurat: z
    .string()
    .trim()
    .min(1, 'Nomor surat wajib diisi')
    .max(100, 'Nomor surat maksimal 100 karakter'),
  jenisPerjalanan: z.enum(
    ['DALAM_KOTA', 'LUAR_KOTA'],
    {
      message: 'Jenis perjalanan dinas wajib dipilih',
    },
  ),
  tanggalPelaksanaan: tanggalSchema('Tanggal pelaksanaan'),
  tanggalSurat: tanggalSchema('Tanggal surat'),
  keterangan: z
    .string()
    .trim()
    .max(5000, 'Keterangan maksimal 5000 karakter')
    .optional(),
})

export type SuratPernyataanFormValues = z.infer<
  typeof suratPernyataanSchema
>
