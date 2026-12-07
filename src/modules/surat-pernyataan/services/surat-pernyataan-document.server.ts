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

type SuratPernyataanDocumentData = {
  pegawai: {
    nama: string
    nipBaru: string | null
  }
  nomorSurat: string
  jenisPerjalanan: 'DALAM_KOTA' | 'LUAR_KOTA'
  tanggalPelaksanaan: Date
  tanggalSurat: Date
}

export async function generateSuratPernyataanDocument(
  id: string,
  data?: SuratPernyataanDocumentData,
) {
  const suratPernyataan = data ?? await prisma.suratPernyataan.findUnique({
    where: { id },
    include: {
      pegawai: {
        select: {
          nama: true,
          nipBaru: true,
        },
      },
    },
  })

  if (!suratPernyataan) {
    throw new ApiError(
      404,
      'SURAT_PERNYATAAN_NOT_FOUND',
      'Surat pernyataan tidak ditemukan.',
    )
  }

  if (!suratPernyataan.pegawai.nipBaru) {
    throw new ApiError(
      422,
      'EMPLOYEE_NIP_NOT_FOUND',
      'Data NIP pegawai tidak ditemukan.',
    )
  }

  const templatePath = path.join(
    process.cwd(),
    'src/modules/surat-pernyataan/templates/surat-pernyataan-template.docx',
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
    nama: suratPernyataan.pegawai.nama,
    nip: suratPernyataan.pegawai.nipBaru,
    jenis_perjalanan: suratPernyataan.jenisPerjalanan === 'DALAM_KOTA'
      ? 'Dalam Kota'
      : 'Luar Kota',
    nomor_surat_pernyataan: suratPernyataan.nomorSurat,
    tanggal_pelaksanaan: formatTanggal(
      suratPernyataan.tanggalPelaksanaan,
    ),
    tanggal_surat: formatTanggal(suratPernyataan.tanggalSurat),
  })

  return doc.toBuffer()
}
