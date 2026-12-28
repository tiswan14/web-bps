import Docxtemplater from 'docxtemplater'
import PizZip from 'pizzip'
import { readFile } from 'node:fs/promises'
import path from 'node:path'

import { ApiError } from '@/lib/api'
import { prisma } from '@/lib/prisma'
import type { BeritaAcaraInput } from '../schemas/berita-acara.schema'

const SATUAN = ['', 'satu', 'dua', 'tiga', 'empat', 'lima', 'enam', 'tujuh', 'delapan', 'sembilan', 'sepuluh', 'sebelas']

function terbilang(n: number): string {
  if (n < 12) return SATUAN[n]
  if (n < 20) return `${terbilang(n - 10)} belas`
  if (n < 100) return `${terbilang(Math.floor(n / 10))} puluh ${terbilang(n % 10)}`.trim()
  if (n < 1000) return n < 200 ? `seratus ${terbilang(n - 100)}`.trim() : `${terbilang(Math.floor(n / 100))} ratus ${terbilang(n % 100)}`.trim()
  if (n < 2000) return `seribu ${terbilang(n - 1000)}`.trim()
  return `${terbilang(Math.floor(n / 1000))} ribu ${terbilang(n % 1000)}`.trim()
}

const format = (d: Date, opsi: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat('id-ID', { ...opsi, timeZone: 'UTC' }).format(d)

export async function generateBeritaAcaraDocument(id: string) {
  const surat = await prisma.beritaAcara.findUnique({ where: { id } })
  if (!surat) throw new ApiError(404, 'NOT_FOUND', 'Berita acara tidak ditemukan.')

  const template = await readFile(
    path.join(process.cwd(), `src/modules/berita-acara/templates/berita-acara-${surat.jenis === 'BMN' ? 'bmn' : 'persediaan'}-template.docx`),
  )
  const doc = new Docxtemplater(new PizZip(template), {
    delimiters: { start: '{{', end: '}}' },
    paragraphLoop: true,
    linebreaks: true,
  })

  const tgl = surat.tanggalSurat
  const barang = surat.barang as BeritaAcaraInput['barang']

  doc.render({
    nomor_surat: surat.nomorSurat,
    tanggal_surat: format(tgl, { day: 'numeric', month: 'long', year: 'numeric' }),
    hari: format(tgl, { weekday: 'long' }),
    tanggal_terbilang: terbilang(tgl.getUTCDate()),
    bulan: format(tgl, { month: 'long' }),
    tahun_terbilang: terbilang(tgl.getUTCFullYear()),
    tanggal_angka: format(tgl, { day: '2-digit', month: '2-digit', year: 'numeric' }).replace(/\//g, '-'),
    lokasi_serah_terima: surat.lokasi,
    tempat_surat: surat.tempatSurat,
    nama_pihak_pertama: surat.namaPertama,
    nip_pihak_pertama: surat.nipPertama,
    jabatan_pihak_pertama: surat.jabatanPertama,
    nama_pihak_kedua: surat.namaKedua,
    nip_pihak_kedua: surat.nipKedua,
    jabatan_pihak_kedua: surat.jabatanKedua,
    barang: barang.map((b, i) => ({ ...b, no: i + 1, keterangan: b.keterangan || '-' })),
  })

  return {
    buffer: doc.toBuffer(),
    filename: `BAST-${surat.jenis === 'BMN' ? 'BMN' : 'Persediaan'}-${surat.nomorSurat.replace(/[\\/:*?"<>|]/g, '-')}.docx`,
  }
}
