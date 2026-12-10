import Docxtemplater from 'docxtemplater'
import PizZip from 'pizzip'
import { readFile } from 'node:fs/promises'
import path from 'node:path'

import { ApiError } from '@/lib/api'
import { formatTanggalIndonesia } from '@/lib/date'
import { prisma } from '@/lib/prisma'

const TEMPLATE_PATH = path.join(
  process.cwd(),
  'src/modules/daftar-pengeluaran-riil/templates/daftar-pengeluaran-riil-template.docx',
)

function formatRupiah(value: number) {
  return new Intl.NumberFormat('id-ID').format(value)
}

export async function generateDaftarPengeluaranRiilDocument(id: string) {
  const data = await prisma.daftarPengeluaranRiil.findUnique({
    where: { id },
    select: {
      namaPelaksana: true,
      nipPelaksana: true,
      namaPpk: true,
      nipPpk: true,
      nomorSpd: true,
      tanggalSpd: true,
      asal: true,
      tujuan: true,
      jumlah: true,
      tanggalDokumen: true,
    },
  })

  if (!data) {
    throw new ApiError(
      404,
      'NOT_FOUND',
      'Daftar pengeluaran riil tidak ditemukan.',
    )
  }

  const zip = new PizZip(await readFile(TEMPLATE_PATH))

  const doc = new Docxtemplater(zip, {
    delimiters: { start: '{{', end: '}}' },
    paragraphLoop: true,
    linebreaks: true,
    // Template boleh memakai {{ nama }} maupun {{nama}}.
    parser: (tag: string) => ({
      get: (scope: Record<string, unknown>) =>
        tag === '.' ? scope : scope[tag.trim()],
    }),
  })

  const jumlah = formatRupiah(data.jumlah)

  doc.render({
    nama: data.namaPelaksana,
    nip: data.nipPelaksana,
    nomor: data.nomorSpd,
    tanggal_spd: formatTanggalIndonesia(data.tanggalSpd),
    asal: data.asal,
    tujuan: data.tujuan,
    jumlah,
    total: jumlah,
    nama_ppk: data.namaPpk,
    nip_ppk: data.nipPpk,
    tanggal_dokumen: formatTanggalIndonesia(data.tanggalDokumen),
  })

  return {
    buffer: doc.toBuffer(),
    namaPelaksana: data.namaPelaksana,
  }
}
