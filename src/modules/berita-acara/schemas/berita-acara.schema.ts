import { z } from 'zod'

const teks = (label: string, max: number) =>
  z.string().trim().min(1, `${label} wajib diisi.`).max(max, `${label} terlalu panjang.`)

const tanggal = (label: string) =>
  z.string().refine((v) => {
    const d = new Date(`${v}T00:00:00.000Z`)
    return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === v
  }, `${label} tidak valid.`)

export const barangSchema = z.object({
  kode_barang: teks('Kode barang', 50),
  nama_barang: teks('Nama barang', 255),
  jumlah: z.number().int().positive('Jumlah minimal 1.'),
  satuan: teks('Satuan', 30),
  keterangan: z.string().trim().max(255).default(''),
})

const isi = z.object({
  tanggalSurat: tanggal('Tanggal surat'),
  lokasi: teks('Lokasi serah terima', 255),
  tempatSurat: teks('Tempat surat', 100),
  pertamaId: teks('Pihak pertama', 50),
  keduaId: teks('Pihak kedua', 50),
  barang: z.array(barangSchema).min(1, 'Minimal satu barang.'),
})

const bedaPihak = (v: { pertamaId: string; keduaId: string }) => v.pertamaId !== v.keduaId
const PESAN_PIHAK = 'Pihak pertama dan kedua tidak boleh sama.'

export const beritaAcaraSchema = isi.refine(bedaPihak, PESAN_PIHAK)

// tanggal dikunci saat edit karena menentukan tahun dan nomor surat
export const beritaAcaraUpdateSchema = isi
  .omit({ tanggalSurat: true })
  .refine(bedaPihak, PESAN_PIHAK)

export type BeritaAcaraInput = z.infer<typeof beritaAcaraSchema>
export type BeritaAcaraUpdateInput = z.infer<typeof beritaAcaraUpdateSchema>

export const barangBmnSchema = z.object({
  kode_barang: teks('Kode barang', 50),
  nup: z.number().int().positive('NUP minimal 1.'),
  nama_barang: teks('Nama barang', 255),
  merk: teks('Merk / Tipe / SN', 255),
  tahun: z.number().int().min(1900, 'Tahun tidak valid.').max(2100, 'Tahun tidak valid.'),
  kondisi: z.enum(['Baik', 'Rusak Ringan', 'Rusak Berat']),
})

export const beritaAcaraBmnSchema = isi
  .extend({ barang: z.array(barangBmnSchema).min(1, 'Minimal satu barang.') })
  .refine(bedaPihak, PESAN_PIHAK)

export type BeritaAcaraBmnInput = z.infer<typeof beritaAcaraBmnSchema>

export const beritaAcaraBmnUpdateSchema = isi
  .omit({ tanggalSurat: true })
  .extend({ barang: z.array(barangBmnSchema).min(1, 'Minimal satu barang.') })
  .refine(bedaPihak, PESAN_PIHAK)

export type BeritaAcaraBmnUpdateInput = z.infer<typeof beritaAcaraBmnUpdateSchema>
