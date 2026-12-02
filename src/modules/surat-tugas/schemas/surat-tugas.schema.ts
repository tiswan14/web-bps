import { z } from 'zod'

const pesertaSchema = z.object({
  jenisPeserta: z.enum(['PEGAWAI', 'MITRA']),
  pegawaiId: z.string().optional().nullable(),
  mitraId: z.string().optional().nullable(),
  jabatan: z.string().trim().min(1, 'Jabatan peserta wajib diisi'),
  wilayahTugas: z
    .string()
    .trim()
    .min(1, 'Kecamatan wilayah tugas wajib dipilih')
    .max(150),
})

const poinSchema = z
  .string()
  .trim()
  .min(1, 'Poin wajib diisi')
  .max(5000, 'Poin maksimal 5000 karakter')

export const suratTugasSchema = z.object({
  nomorSurat: z.string().trim().min(1, 'Nomor surat wajib diisi').max(100),
  tanggalSurat: z.string().min(1, 'Tanggal surat wajib diisi'),

  menimbang: z
    .array(poinSchema)
    .min(1, 'Minimal harus ada satu poin menimbang'),

  mengingat: z
    .array(poinSchema)
    .min(1, 'Minimal harus ada satu poin mengingat'),

  tujuan: z.string().trim().min(1, 'Tujuan penugasan wajib diisi'),
  tanggalPelaksanaan: z.string().min(1, 'Tanggal pelaksanaan wajib diisi'),
  lokasiPelaksanaan: z.string().trim().optional(),

  namaPenandatangan: z.string().trim().min(1, 'Nama penandatangan wajib diisi'),
  jabatanPenandatangan: z.string().trim().min(1, 'Jabatan penandatangan wajib diisi'),

  peserta: z.array(pesertaSchema).min(1, 'Minimal harus ada satu peserta'),
}).superRefine((data, ctx) => {
  data.peserta.forEach((peserta, index) => {
    if (peserta.jenisPeserta === 'PEGAWAI') {
      if (!peserta.pegawaiId) {
        ctx.addIssue({
          code: 'custom',
          path: ['peserta', index, 'pegawaiId'],
          message: 'Pegawai wajib dipilih',
        })
      }

      if (peserta.mitraId) {
        ctx.addIssue({
          code: 'custom',
          path: ['peserta', index, 'mitraId'],
          message: 'Peserta pegawai tidak boleh memiliki ID mitra',
        })
      }
    }

    if (peserta.jenisPeserta === 'MITRA') {
      if (!peserta.mitraId) {
        ctx.addIssue({
          code: 'custom',
          path: ['peserta', index, 'mitraId'],
          message: 'Mitra wajib dipilih',
        })
      }

      if (peserta.pegawaiId) {
        ctx.addIssue({
          code: 'custom',
          path: ['peserta', index, 'pegawaiId'],
          message: 'Peserta mitra tidak boleh memiliki ID pegawai',
        })
      }
    }
  })
})

export type SuratTugasFormValues = z.infer<typeof suratTugasSchema>
