
import Docxtemplater from 'docxtemplater'
import PizZip from 'pizzip'
import { readFile } from 'node:fs/promises'
import path from 'node:path'

import { ApiError } from '@/lib/api'
import { prisma } from '@/lib/prisma'

function formatTanggal(date: Date) {
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date)
}

function formatTanggalLampiran(date: Date) {
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  })
    .format(date)
    .toLocaleUpperCase('id-ID')
}

function formatMenimbang(items: string[]) {
  return items
    .filter((item) => item.trim())
    .map((isi, index) => ({
      label: index === 0 ? 'Menimbang :' : '',
      huruf: `${String.fromCharCode(97 + index)}.`,
      isi,
    }))
}

function formatMengingat(items: string[]) {
  return items
    .filter((item) => item.trim())
    .map((isi, index) => ({
      label: index === 0 ? 'Mengingat :' : '',
      nomor: `${index + 1}.`,
      isi,
    }))
}

export async function generateSuratTugasDocument(id: string) {
  const suratTugas = await prisma.suratTugas.findUnique({
    where: { id },
    include: {
      peserta: {
        orderBy: [
          { createdAt: 'asc' },
          { id: 'asc' },
        ],
      },
    },
  })

  if (!suratTugas) {
    throw new ApiError(
      404,
      'SURAT_TUGAS_NOT_FOUND',
      'Surat tugas tidak ditemukan.',
    )
  }

  const templatePath = path.join(
    process.cwd(),
    'src/modules/surat-tugas/templates/surat-tugas-template.docx',
  )

  const templateBuffer = await readFile(templatePath)
  const zip = new PizZip(templateBuffer)

  const doc = new Docxtemplater(zip, {
    delimiters: {
      start: '{{',
      end: '}}',
    },
    paragraphLoop: true,
    linebreaks: true,
  })

  doc.render({
    nomor_surat: suratTugas.nomorSurat,
    menimbang: formatMenimbang(suratTugas.menimbang),
    mengingat: formatMengingat(suratTugas.mengingat),
    nama_kegiatan: suratTugas.tujuan,
    nama_kegiatan_upper: suratTugas.tujuan.toUpperCase(),
    tanggal_pelaksanaan: formatTanggal(
      suratTugas.tanggalPelaksanaan,
    ),
    tanggal_pelaksanaan_upper: formatTanggalLampiran(
      suratTugas.tanggalPelaksanaan,
    ),
    lokasi_pelaksanaan: suratTugas.lokasiPelaksanaan
      ? ` di ${suratTugas.lokasiPelaksanaan}`
      : '',
    tanggal_surat: formatTanggal(suratTugas.tanggalSurat),
    nama_penandatangan: suratTugas.namaPenandatangan,
    jabatan_penandatangan: suratTugas.jabatanPenandatangan,
    peserta: suratTugas.peserta.map((peserta, index) => ({
      no: index + 1,
      nama: peserta.nama,
      asal_kecamatan: peserta.asalKecamatan ?? '-',
      jabatan: peserta.jabatan,
    })),
  })

  return doc.toBuffer()
}
