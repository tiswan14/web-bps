import { z } from 'zod'

const teks = (label: string, max: number) =>
  z.string().trim().min(1, `${label} wajib diisi.`).max(max, `${label} terlalu panjang.`)

const tanggal = (label: string) =>
  z.string().refine((v) => {
    const d = new Date(`${v}T00:00:00.000Z`)
    return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === v
  }, `${label} tidak valid.`)

export const suratUndanganSchema = z.object({
  jenis: z.enum(['INTERNAL', 'EKSTERNAL']),
  isSisip: z.boolean().default(false),
  tanggalManual: z.string().optional(),
  kodeKlasifikasi: teks('Klasifikasi', 50),
  sifat: z.enum(['B', 'T', 'R']),
  jumlahLampiran: z.string().trim().max(50).optional(),
  kepada: teks('Kepada', 255),
  tujuan: teks('Isi surat', 5000),
  catatan: z.string().trim().max(2000).optional(),
  useEsign: z.boolean().default(false),
  namaAcara: teks('Perihal', 255),
  tanggalAcara: tanggal('Tanggal acara'),
  waktu: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Waktu tidak valid.'),
  tempat: teks('Tempat', 255),
  acara: teks('Acara', 2000),
})

export type SuratUndanganInput = z.infer<typeof suratUndanganSchema>

export const suratUndanganUpdateSchema = suratUndanganSchema.pick({
  jumlahLampiran: true,
  kepada: true,
  tujuan: true,
  catatan: true,
  namaAcara: true,
  tanggalAcara: true,
  waktu: true,
  tempat: true,
  acara: true,
})

export type SuratUndanganUpdateInput = z.infer<typeof suratUndanganUpdateSchema>
