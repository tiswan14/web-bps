import { z } from 'zod'

export const daftarPengeluaranRiilSchema = z.object({
  nama: z.string().min(1, 'Nama pelaksana wajib diisi'),
  nip: z.string().min(1, 'NIP wajib diisi'),
  nomor: z.string().min(1, 'Nomor SPD wajib diisi'),
  tanggal_spd: z.string().min(1, 'Tanggal SPD wajib diisi'),
  asal: z.string().min(1, 'Asal perjalanan wajib diisi'),
  tujuan: z.string().min(1, 'Tujuan perjalanan wajib diisi'),
  jumlah: z.number().positive('Jumlah biaya harus lebih dari 0'),
  nama_ppk: z.string().min(1, 'Nama PPK wajib diisi'),
  nip_ppk: z.string().min(1, 'NIP PPK wajib diisi'),
  tanggal_dokumen: z.string().min(1, 'Tanggal dokumen wajib diisi'),
})

export type DaftarPengeluaranRiilFormValues = z.infer<
  typeof daftarPengeluaranRiilSchema
>
