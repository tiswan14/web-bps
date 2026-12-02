import { z } from 'zod'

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
  tanggalPelaksanaan: z
    .string()
    .min(1, 'Tanggal pelaksanaan wajib diisi')
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Format tanggal pelaksanaan tidak valid'),
  tanggalSurat: z
    .string()
    .min(1, 'Tanggal surat wajib diisi')
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Format tanggal surat tidak valid'),
})

export type SuratPernyataanFormValues = z.infer<
  typeof suratPernyataanSchema
>
