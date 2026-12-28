import { z } from 'zod'

const teks = (label: string, max: number) =>
  z.string().trim().min(1, `${label} wajib diisi.`).max(max, `${label} terlalu panjang.`)

export const notaDinasUpdateSchema = z.object({
  kepada: teks('Kepada', 255),
  dari: z.string().trim().max(255).optional(),
  hal: teks('Hal', 255),
  alineaPembuka: teks('Alinea pembuka', 2000),
  isi: teks('Isi', 10000),
  alineaPenutup: teks('Alinea penutup', 2000),
  tempatSurat: z.string().trim().max(100).optional(),
  tembusan: z.array(teks('Tembusan', 255)).max(20).default([]),
  penandatanganId: teks('Penandatangan', 100),
})

export const notaDinasSchema = notaDinasUpdateSchema.extend({
  jenis: z.enum(['NOTA_DINAS', 'MEMORANDUM']),
  kodeKlasifikasi: teks('Klasifikasi', 50),
})

export type NotaDinasInput = z.infer<typeof notaDinasSchema>
export type NotaDinasUpdateInput = z.infer<typeof notaDinasUpdateSchema>
